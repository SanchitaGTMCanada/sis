
const prisma = require("../config/prisma");

// ==========================================
// SHARED INCLUDE CONFIGURATIONS
// ==========================================

const requirementInclude = {
  program: {
    select: {
      id: true,
      name: true,
      code: true,
    },
  },
  _count: {
    select: {
      placements: true,
    },
  },
};

const placementInclude = {
  student: {
    select: {
      id: true,
      studentNumber: true,
      firstName: true,
      lastName: true,
      email: true,
    },
  },
  program: {
    select: {
      id: true,
      name: true,
      code: true,
    },
  },
  requirement: {
    select: {
      id: true,
      title: true,
      requiredHours: true,
    },
  },
  internalSupervisor: {
    select: {
      id: true,
      staffCode: true,
      name: true,
      email: true,
      designation: true,
    },
  },
  _count: {
    select: {
      hourLogs: true,
      approvals: true,
    },
  },
};

const validPracticumStatuses = [
  "NOT_STARTED",
  "PLANNED",
  "IN_PROGRESS",
  "COMPLETED",
  "ON_HOLD",
  "CANCELLED",
];

const isValidId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0;
};

const parseDate = (value) => {
  if (value === null || value === "") return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? undefined : date;
};

// ==========================================
// PRACTICUM REQUIREMENTS
// ==========================================

// GET ALL REQUIREMENTS
// Optional filter: ?programId=1

const getPracticumRequirements = async (req, res, next) => {
  try {
    const where = {};

    if (req.query.programId !== undefined) {
      if (!isValidId(req.query.programId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid program ID.",
        });
      }

      where.programId = Number(req.query.programId);
    }

    const requirements = await prisma.practicumRequirement.findMany({
      where,
      include: requirementInclude,
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      success: true,
      count: requirements.length,
      data: requirements,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE REQUIREMENT

const getPracticumRequirementById = async (req, res, next) => {
  try {
    const requirementId = Number(req.params.id);

    if (!isValidId(requirementId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid requirement ID.",
      });
    }

    const requirement = await prisma.practicumRequirement.findUnique({
      where: { id: requirementId },
      include: requirementInclude,
    });

    if (!requirement) {
      return res.status(404).json({
        success: false,
        message: "Practicum requirement not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: requirement,
    });
  } catch (error) {
    next(error);
  }
};

// CREATE REQUIREMENT

const createPracticumRequirement = async (req, res, next) => {
  try {
    const {
      title,
      description,
      requiredHours,
      isRequired = true,
      isActive = true,
      programId,
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      requiredHours === undefined ||
      requiredHours === "" ||
      !isValidId(programId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Title, required hours and valid program are required.",
      });
    }

    const hours = Number(requiredHours);

    if (
      !Number.isFinite(hours) ||
      hours <= 0 ||
      hours > 99999.99
    ) {
      return res.status(400).json({
        success: false,
        message: "Required hours must be a valid positive number.",
      });
    }

    if (
      typeof isRequired !== "boolean" ||
      typeof isActive !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "isRequired and isActive must be boolean values.",
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be a string or null.",
      });
    }

    const program = await prisma.program.findUnique({
      where: { id: Number(programId) },
    });

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found.",
      });
    }

    const requirement = await prisma.practicumRequirement.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        requiredHours: hours,
        isRequired,
        isActive,
        programId: Number(programId),
      },
      include: requirementInclude,
    });

    res.status(201).json({
      success: true,
      message: "Practicum requirement created successfully.",
      data: requirement,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE REQUIREMENT

const updatePracticumRequirement = async (req, res, next) => {
  try {
    const requirementId = Number(req.params.id);

    if (!isValidId(requirementId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid requirement ID.",
      });
    }

    const existing = await prisma.practicumRequirement.findUnique({
      where: { id: requirementId },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Practicum requirement not found.",
      });
    }

    const {
      title,
      description,
      requiredHours,
      isRequired,
      isActive,
      programId,
    } = req.body;

    const data = {};

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Requirement title cannot be empty.",
        });
      }

      data.title = title.trim();
    }

    if (description !== undefined) {
      if (
        description !== null &&
        typeof description !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid description.",
        });
      }

      data.description = description?.trim() || null;
    }

    if (requiredHours !== undefined) {
      const hours = Number(requiredHours);

      if (
        requiredHours === "" ||
        !Number.isFinite(hours) ||
        hours <= 0 ||
        hours > 99999.99
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid required hours.",
        });
      }

      data.requiredHours = hours;
    }

    if (isRequired !== undefined) {
      if (typeof isRequired !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isRequired must be a boolean.",
        });
      }

      data.isRequired = isRequired;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be a boolean.",
        });
      }

      data.isActive = isActive;
    }

    if (programId !== undefined) {
      if (!isValidId(programId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid program ID.",
        });
      }

      const program = await prisma.program.findUnique({
        where: { id: Number(programId) },
      });

      if (!program) {
        return res.status(404).json({
          success: false,
          message: "Program not found.",
        });
      }

      data.programId = Number(programId);
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    const updated = await prisma.practicumRequirement.update({
      where: { id: requirementId },
      data,
      include: requirementInclude,
    });

    res.status(200).json({
      success: true,
      message: "Practicum requirement updated successfully.",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE REQUIREMENT

const deletePracticumRequirement = async (req, res, next) => {
  try {
    const requirementId = Number(req.params.id);

    if (!isValidId(requirementId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid requirement ID.",
      });
    }

    const requirement = await prisma.practicumRequirement.findUnique({
      where: { id: requirementId },
      include: {
        _count: {
          select: { placements: true },
        },
      },
    });

    if (!requirement) {
      return res.status(404).json({
        success: false,
        message: "Practicum requirement not found.",
      });
    }

    if (requirement._count.placements > 0) {
      return res.status(409).json({
        success: false,
        message:
          "This requirement has linked placements. Deactivate it instead.",
        data: {
          placements: requirement._count.placements,
        },
      });
    }

    await prisma.practicumRequirement.delete({
      where: { id: requirementId },
    });

    res.status(200).json({
      success: true,
      message: "Practicum requirement deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// STUDENT PRACTICUM PLACEMENTS
// ==========================================

// GET ALL PLACEMENTS
// Optional filters:
// ?studentId=1
// ?programId=1
// ?status=IN_PROGRESS

const getPracticumPlacements = async (req, res, next) => {
  try {
    const where = {};

    for (const field of ["studentId", "programId"]) {
      if (req.query[field] !== undefined) {
        if (!isValidId(req.query[field])) {
          return res.status(400).json({
            success: false,
            message: `Invalid ${field}.`,
          });
        }

        where[field] = Number(req.query[field]);
      }
    }

    if (req.query.status !== undefined) {
      if (!validPracticumStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid practicum status.",
        });
      }

      where.status = req.query.status;
    }

    const placements = await prisma.practicumPlacement.findMany({
      where,
      include: placementInclude,
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      success: true,
      count: placements.length,
      data: placements,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE PLACEMENT

const getPracticumPlacementById = async (req, res, next) => {
  try {
    const placementId = Number(req.params.id);

    if (!isValidId(placementId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid placement ID.",
      });
    }

    const placement = await prisma.practicumPlacement.findUnique({
      where: { id: placementId },
      include: {
        ...placementInclude,
        hourLogs: {
          orderBy: { date: "desc" },
        },
        approvals: {
          include: {
            approvedBy: {
              select: {
                id: true,
                name: true,
                staffCode: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!placement) {
      return res.status(404).json({
        success: false,
        message: "Practicum placement not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: placement,
    });
  } catch (error) {
    next(error);
  }
};

// CREATE PLACEMENT

const createPracticumPlacement = async (req, res, next) => {
  try {
    const {
      placementName,
      organization,
      location,
      contactName,
      contactEmail,
      contactPhone,
      startDate,
      endDate,
      requiredHours,
      studentId,
      programId,
      requirementId,
      internalSupervisorId,
      notes,
    } = req.body;

    if (
      typeof placementName !== "string" ||
      !placementName.trim() ||
      typeof organization !== "string" ||
      !organization.trim() ||
      requiredHours === undefined ||
      requiredHours === "" ||
      !isValidId(studentId) ||
      !isValidId(programId)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Placement name, organization, required hours, student and program are required.",
      });
    }

    const hours = Number(requiredHours);

    if (
      !Number.isFinite(hours) ||
      hours <= 0 ||
      hours > 99999.99
    ) {
      return res.status(400).json({
        success: false,
        message: "Required hours must be a valid positive number.",
      });
    }

    const parsedStartDate = parseDate(startDate);
    const parsedEndDate = parseDate(endDate);

    if (
      parsedStartDate === undefined ||
      parsedEndDate === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid placement date.",
      });
    }

    if (
      parsedStartDate &&
      parsedEndDate &&
      parsedEndDate < parsedStartDate
    ) {
      return res.status(400).json({
        success: false,
        message: "End date cannot be before start date.",
      });
    }

    if (
      requirementId !== undefined &&
      requirementId !== null &&
      requirementId !== "" &&
      !isValidId(requirementId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid practicum requirement ID.",
      });
    }

    if (
      internalSupervisorId !== undefined &&
      internalSupervisorId !== null &&
      internalSupervisorId !== "" &&
      !isValidId(internalSupervisorId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid internal supervisor ID.",
      });
    }

    const student = await prisma.student.findUnique({
      where: { id: Number(studentId) },
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    const program = await prisma.program.findUnique({
      where: { id: Number(programId) },
    });

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found.",
      });
    }

    if (student.programId !== Number(programId)) {
      return res.status(400).json({
        success: false,
        message: "The selected program does not match the student's program.",
      });
    }

    if (requirementId) {
      const requirement = await prisma.practicumRequirement.findUnique({
        where: { id: Number(requirementId) },
      });

      if (!requirement) {
        return res.status(404).json({
          success: false,
          message: "Practicum requirement not found.",
        });
      }

      if (
        requirement.programId !== Number(programId) ||
        !requirement.isActive
      ) {
        return res.status(400).json({
          success: false,
          message:
            "The selected requirement is inactive or belongs to another program.",
        });
      }
    }

    if (internalSupervisorId) {
      const supervisor = await prisma.staff.findUnique({
        where: { id: Number(internalSupervisorId) },
      });

      if (!supervisor || !supervisor.isActive) {
        return res.status(404).json({
          success: false,
          message: "Active internal supervisor not found.",
        });
      }
    }

    const placement = await prisma.practicumPlacement.create({
      data: {
        placementName: placementName.trim(),
        organization: organization.trim(),
        location: location?.trim() || null,
        contactName: contactName?.trim() || null,
        contactEmail: contactEmail?.trim() || null,
        contactPhone: contactPhone?.trim() || null,
        startDate: parsedStartDate,
        endDate: parsedEndDate,
        requiredHours: hours,
        studentId: Number(studentId),
        programId: Number(programId),
        requirementId:
          requirementId ? Number(requirementId) : null,
        internalSupervisorId:
          internalSupervisorId ? Number(internalSupervisorId) : null,
        notes: notes?.trim() || null,
        status: "PLANNED",
      },
      include: placementInclude,
    });

    res.status(201).json({
      success: true,
      message: "Practicum placement created successfully.",
      data: placement,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE PLACEMENT

const updatePracticumPlacement = async (req, res, next) => {
  try {
    const placementId = Number(req.params.id);

    if (!isValidId(placementId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid placement ID.",
      });
    }

    const existing = await prisma.practicumPlacement.findUnique({
      where: { id: placementId },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Practicum placement not found.",
      });
    }

    const {
      placementName,
      organization,
      location,
      contactName,
      contactEmail,
      contactPhone,
      startDate,
      endDate,
      requiredHours,
      studentId,
      programId,
      requirementId,
      internalSupervisorId,
      notes,
      status,
    } = req.body;

    const data = {};

    if (placementName !== undefined) {
      if (
        typeof placementName !== "string" ||
        !placementName.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Placement name cannot be empty.",
        });
      }

      data.placementName = placementName.trim();
    }

    if (organization !== undefined) {
      if (
        typeof organization !== "string" ||
        !organization.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Organization cannot be empty.",
        });
      }

      data.organization = organization.trim();
    }

    const optionalTextFields = [
      "location",
      "contactName",
      "contactEmail",
      "contactPhone",
      "notes",
    ];

    for (const field of optionalTextFields) {
      if (req.body[field] !== undefined) {
        if (
          req.body[field] !== null &&
          typeof req.body[field] !== "string"
        ) {
          return res.status(400).json({
            success: false,
            message: `${field} must be a string or null.`,
          });
        }

        data[field] = req.body[field]?.trim() || null;
      }
    }

    if (requiredHours !== undefined) {
      const hours = Number(requiredHours);

      if (
        requiredHours === "" ||
        !Number.isFinite(hours) ||
        hours <= 0 ||
        hours > 99999.99
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid required hours.",
        });
      }

      data.requiredHours = hours;
    }

    for (const field of ["startDate", "endDate"]) {
      if (req.body[field] !== undefined) {
        const date = parseDate(req.body[field]);

        if (date === undefined) {
          return res.status(400).json({
            success: false,
            message: `Invalid ${field}.`,
          });
        }

        data[field] = date;
      }
    }

    const finalStartDate =
      data.startDate !== undefined
        ? data.startDate
        : existing.startDate;

    const finalEndDate =
      data.endDate !== undefined
        ? data.endDate
        : existing.endDate;

    if (
      finalStartDate &&
      finalEndDate &&
      finalEndDate < finalStartDate
    ) {
      return res.status(400).json({
        success: false,
        message: "End date cannot be before start date.",
      });
    }

    const finalStudentId =
      studentId !== undefined ? Number(studentId) : existing.studentId;

    const finalProgramId =
      programId !== undefined ? Number(programId) : existing.programId;

    if (
      (studentId !== undefined && !isValidId(studentId)) ||
      (programId !== undefined && !isValidId(programId))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid student or program ID.",
      });
    }

    if (studentId !== undefined || programId !== undefined) {
      const student = await prisma.student.findUnique({
        where: { id: finalStudentId },
      });

      if (!student) {
        return res.status(404).json({
          success: false,
          message: "Student not found.",
        });
      }

      const program = await prisma.program.findUnique({
        where: { id: finalProgramId },
      });

      if (!program) {
        return res.status(404).json({
          success: false,
          message: "Program not found.",
        });
      }

      if (student.programId !== finalProgramId) {
        return res.status(400).json({
          success: false,
          message: "The selected program does not match the student's program.",
        });
      }

      if (studentId !== undefined) data.studentId = finalStudentId;
      if (programId !== undefined) data.programId = finalProgramId;
    }

    if (requirementId !== undefined) {
      if (
        requirementId !== null &&
        requirementId !== "" &&
        !isValidId(requirementId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid requirement ID.",
        });
      }

      if (requirementId === null || requirementId === "") {
        data.requirementId = null;
      } else {
        const requirement = await prisma.practicumRequirement.findUnique({
          where: { id: Number(requirementId) },
        });

        if (!requirement) {
          return res.status(404).json({
            success: false,
            message: "Practicum requirement not found.",
          });
        }

        if (
          !requirement.isActive ||
          requirement.programId !== finalProgramId
        ) {
          return res.status(400).json({
            success: false,
            message: "Requirement is inactive or belongs to another program.",
          });
        }

        data.requirementId = Number(requirementId);
      }
    }

    if (internalSupervisorId !== undefined) {
      if (
        internalSupervisorId !== null &&
        internalSupervisorId !== "" &&
        !isValidId(internalSupervisorId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid supervisor ID.",
        });
      }

      if (
        internalSupervisorId === null ||
        internalSupervisorId === ""
      ) {
        data.internalSupervisorId = null;
      } else {
        const supervisor = await prisma.staff.findUnique({
          where: { id: Number(internalSupervisorId) },
        });

        if (!supervisor || !supervisor.isActive) {
          return res.status(404).json({
            success: false,
            message: "Active supervisor not found.",
          });
        }

        data.internalSupervisorId = Number(internalSupervisorId);
      }
    }

    if (status !== undefined) {
      if (!validPracticumStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid practicum status.",
        });
      }

      data.status = status;
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    const updated = await prisma.practicumPlacement.update({
      where: { id: placementId },
      data,
      include: placementInclude,
    });

    res.status(200).json({
      success: true,
      message: "Practicum placement updated successfully.",
      data: updated,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Practicum placement not found.",
      });
    }

    next(error);
  }
};

// DELETE PLACEMENT

const deletePracticumPlacement = async (req, res, next) => {
  try {
    const placementId = Number(req.params.id);

    if (!isValidId(placementId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid placement ID.",
      });
    }

    const placement = await prisma.practicumPlacement.findUnique({
      where: { id: placementId },
      include: {
        _count: {
          select: {
            hourLogs: true,
            approvals: true,
          },
        },
      },
    });

    if (!placement) {
      return res.status(404).json({
        success: false,
        message: "Practicum placement not found.",
      });
    }

    if (
      placement._count.hourLogs > 0 ||
      placement._count.approvals > 0
    ) {
      return res.status(409).json({
        success: false,
        message:
          "This placement cannot be deleted because hour logs or approvals are linked to it.",
        data: {
          hourLogs: placement._count.hourLogs,
          approvals: placement._count.approvals,
        },
      });
    }

    await prisma.practicumPlacement.delete({
      where: { id: placementId },
    });

    res.status(200).json({
      success: true,
      message: "Practicum placement deleted successfully.",
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Practicum placement not found.",
      });
    }

    next(error);
  }
};

// ==========================================
// PRACTICUM COMPLETION ELIGIBILITY
// ==========================================

// GET /api/practicum/placements/:id/completion-eligibility

const getPracticumCompletionEligibility = async (req, res, next) => {
  try {
    const placementId = Number(req.params.id);

    if (!isValidId(placementId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid placement ID.",
      });
    }

    const placement = await prisma.practicumPlacement.findUnique({
      where: { id: placementId },
      include: {
        student: {
          select: {
            id: true,
            studentNumber: true,
            firstName: true,
            lastName: true,
          },
        },
        program: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    if (!placement) {
      return res.status(404).json({
        success: false,
        message: "Practicum placement not found.",
      });
    }

    // Count approved hour logs only; pending and rejected hours are excluded.
    const approvedHours = await prisma.practicumHourLog.aggregate({
      where: {
        practicumId: placementId,
        approvalStatus: "APPROVED",
      },
      _sum: {
        hours: true,
      },
    });

    const requiredHours = Number(placement.requiredHours);
    const completedHours = Number(approvedHours._sum.hours || 0);
    const remainingHours = Math.max(0, requiredHours - completedHours);

    const eligible =
      completedHours >= requiredHours &&
      placement.status !== "CANCELLED" &&
      placement.status !== "COMPLETED";

    return res.status(200).json({
      success: true,
      message: eligible
        ? "This placement is eligible for completion approval."
        : "This placement is not yet eligible for completion.",
      data: {
        practicumId: placement.id,
        placementName: placement.placementName,
        student: placement.student,
        program: placement.program,
        status: placement.status,
        requiredHours,
        completedHours,
        remainingHours,
        eligible,
      },
    });
  } catch (error) {
    next(error);
  }
};



// ==========================================
// PRACTICUM COMPLETION APPROVALS
// ==========================================

// GET /api/practicum/approvals
// Optional filters: ?status=PENDING, ?studentId=1, ?programId=1

const getPracticumCompletionApprovals = async (req, res, next) => {
  try {
    const where = {
      approvalType: "COMPLETION",
    };

    if (req.query.status !== undefined) {
      if (!["PENDING", "APPROVED", "REJECTED"].includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid completion approval status.",
        });
      }

      where.status = req.query.status;
    }

    const practicumFilter = {};

    if (req.query.studentId !== undefined) {
      if (!isValidId(req.query.studentId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid student ID.",
        });
      }

      practicumFilter.studentId = Number(req.query.studentId);
    }

    if (req.query.programId !== undefined) {
      if (!isValidId(req.query.programId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid program ID.",
        });
      }

      practicumFilter.programId = Number(req.query.programId);
    }

    if (Object.keys(practicumFilter).length > 0) {
      where.practicum = { is: practicumFilter };
    }

    const approvals = await prisma.practicumApproval.findMany({
      where,
      include: {
        approvedBy: {
          select: {
            id: true,
            name: true,
            staffCode: true,
            designation: true,
          },
        },
        practicum: {
          include: {
            student: {
              select: {
                id: true,
                studentNumber: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
            program: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
            internalSupervisor: {
              select: {
                id: true,
                staffCode: true,
                name: true,
                designation: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      success: true,
      count: approvals.length,
      data: approvals,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// PRACTICUM COMPLETION REQUEST & REVIEW
// ==========================================

// POST /api/practicum/placements/:id/completion-request
const requestPracticumCompletion = async (req, res, next) => {
  try {
    const placementId = Number(req.params.id);

    if (!isValidId(placementId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid placement ID.",
      });
    }

    const placement = await prisma.practicumPlacement.findUnique({
      where: { id: placementId },
    });

    if (!placement) {
      return res.status(404).json({
        success: false,
        message: "Practicum placement not found.",
      });
    }

    if (placement.status === "CANCELLED" || placement.status === "COMPLETED") {
      return res.status(400).json({
        success: false,
        message: "A completion request cannot be submitted for this placement.",
      });
    }

    const approvedHours = await prisma.practicumHourLog.aggregate({
      where: {
        practicumId: placementId,
        approvalStatus: "APPROVED",
      },
      _sum: { hours: true },
    });

    const completedHours = Number(approvedHours._sum.hours || 0);
    const requiredHours = Number(placement.requiredHours);

    if (completedHours < requiredHours) {
      return res.status(400).json({
        success: false,
        message: "Required practicum hours have not been completed.",
        data: {
          requiredHours,
          completedHours,
          remainingHours: Math.max(0, requiredHours - completedHours),
        },
      });
    }

    const existingPending = await prisma.practicumApproval.findFirst({
      where: {
        practicumId: placementId,
        approvalType: "COMPLETION",
        status: "PENDING",
      },
    });

    if (existingPending) {
      return res.status(409).json({
        success: false,
        message: "A completion request is already pending review.",
        data: existingPending,
      });
    }

    const approval = await prisma.practicumApproval.create({
      data: {
        practicumId: placementId,
        approvalType: "COMPLETION",
        status: "PENDING",
        comments: req.body?.comments?.trim() || null,
      },
      include: {
        approvedBy: {
          select: {
            id: true,
            name: true,
            staffCode: true,
            designation: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Practicum completion request submitted for review.",
      data: approval,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/practicum/approvals/:id/review
const reviewPracticumCompletion = async (req, res, next) => {
  try {
    const approvalId = Number(req.params.id);
    const { status, approvedById, comments } = req.body;

    if (!isValidId(approvalId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid approval ID.",
      });
    }

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be APPROVED or REJECTED.",
      });
    }

    if (!isValidId(approvedById)) {
      return res.status(400).json({
        success: false,
        message: "A valid reviewing staff ID is required.",
      });
    }

    if (
      comments !== undefined &&
      comments !== null &&
      typeof comments !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Comments must be a string or null.",
      });
    }

    const [approval, reviewer] = await Promise.all([
      prisma.practicumApproval.findUnique({
        where: { id: approvalId },
        include: { practicum: true },
      }),
      prisma.staff.findUnique({
        where: { id: Number(approvedById) },
        select: { id: true, isActive: true },
      }),
    ]);

    if (!approval) {
      return res.status(404).json({
        success: false,
        message: "Practicum approval record not found.",
      });
    }

    if (approval.approvalType !== "COMPLETION") {
      return res.status(400).json({
        success: false,
        message: "This approval record is not a completion request.",
      });
    }

    if (approval.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "This completion request has already been reviewed.",
      });
    }

    if (!reviewer || !reviewer.isActive) {
      return res.status(404).json({
        success: false,
        message: "Active reviewing staff member not found.",
      });
    }

    const updatedApproval = await prisma.$transaction(async (tx) => {
      const currentPlacement = await tx.practicumPlacement.findUnique({
        where: { id: approval.practicumId },
      });

      if (!currentPlacement || currentPlacement.status === "CANCELLED") {
        throw new Error("The practicum placement is unavailable for completion.");
      }

      if (status === "APPROVED") {
        const approvedHours = await tx.practicumHourLog.aggregate({
          where: {
            practicumId: approval.practicumId,
            approvalStatus: "APPROVED",
          },
          _sum: { hours: true },
        });

        const completedHours = Number(approvedHours._sum.hours || 0);
        const requiredHours = Number(currentPlacement.requiredHours);

        if (completedHours < requiredHours) {
          throw new Error(
            `Completion cannot be approved. ${Math.max(
              0,
              requiredHours - completedHours
            )} practicum hours remain.`
          );
        }

        await tx.practicumPlacement.update({
          where: { id: approval.practicumId },
          data: { status: "COMPLETED" },
        });
      }

      return tx.practicumApproval.update({
        where: { id: approvalId },
        data: {
          status,
          approvedById: Number(approvedById),
          comments: comments?.trim() || null,
          approvedAt: new Date(),
        },
        include: {
          approvedBy: {
            select: {
              id: true,
              name: true,
              staffCode: true,
              designation: true,
            },
          },
          practicum: {
            select: {
              id: true,
              placementName: true,
              status: true,
              requiredHours: true,
              completedHours: true,
            },
          },
        },
      });
    });

    return res.status(200).json({
      success: true,
      message:
        status === "APPROVED"
          ? "Practicum completion approved successfully."
          : "Practicum completion request rejected.",
      data: updatedApproval,
    });
  } catch (error) {
    if (
      error.message?.startsWith("Completion cannot be approved") ||
      error.message?.startsWith("The practicum placement is unavailable")
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

// ==========================================
// EXPORT ALL CONTROLLER FUNCTIONS
// ==========================================

module.exports = {
  // Requirements
  getPracticumRequirements,
  getPracticumRequirementById,
  createPracticumRequirement,
  updatePracticumRequirement,
  deletePracticumRequirement,

  // Placements
  getPracticumPlacements,
  getPracticumPlacementById,
  createPracticumPlacement,
  updatePracticumPlacement,
  deletePracticumPlacement,

  // Completion
  getPracticumCompletionApprovals,
  getPracticumCompletionEligibility,
  requestPracticumCompletion,
  reviewPracticumCompletion,
};
