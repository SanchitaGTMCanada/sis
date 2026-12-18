
const prisma = require("../config/prisma");

const isValidId = (id) => {
  const value = Number(id);
  return Number.isInteger(value) && value > 0;
};

const parseDate = (value) => {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return undefined;
  }

  return date;
};

// Recalculate completed hours using approved logs only.
const updateCompletedHours = async (tx, practicumId) => {
  const result = await tx.practicumHourLog.aggregate({
    where: {
      practicumId,
      approvalStatus: "APPROVED",
    },
    _sum: {
      hours: true,
    },
  });

  await tx.practicumPlacement.update({
    where: { id: practicumId },
    data: {
      completedHours: result._sum.hours || 0,
    },
  });
};

// GET /api/practicum/placements/:practicumId/hours
exports.getPracticumHourLogs = async (req, res, next) => {
  try {
    const { practicumId } = req.params;

    if (!isValidId(practicumId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid practicum placement ID.",
      });
    }

    const placement = await prisma.practicumPlacement.findUnique({
      where: { id: Number(practicumId) },
      select: {
        id: true,
        placementName: true,
        requiredHours: true,
        completedHours: true,
      },
    });

    if (!placement) {
      return res.status(404).json({
        success: false,
        message: "Practicum placement not found.",
      });
    }

    const hourLogs = await prisma.practicumHourLog.findMany({
      where: {
        practicumId: Number(practicumId),
      },
      include: {
     reviewedBy: {
  select: {
    id: true,
    name: true,
    staffCode: true,
    designation: true,
  },
},
      },
      orderBy: [
        { date: "desc" },
        { createdAt: "desc" },
      ],
    });

    return res.status(200).json({
      success: true,
      placement,
      count: hourLogs.length,
      data: hourLogs,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/practicum/placements/:practicumId/hours
exports.createPracticumHourLog = async (req, res, next) => {
  try {
    const { practicumId } = req.params;
    const { date, hours, activity, notes } = req.body;

    if (!isValidId(practicumId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid practicum placement ID.",
      });
    }

    const numericHours = Number(hours);

    if (
      hours === undefined ||
      hours === null ||
      hours === "" ||
      !Number.isFinite(numericHours) ||
      numericHours <= 0 ||
      numericHours > 9999.99
    ) {
      return res.status(400).json({
        success: false,
        message: "Hours must be greater than 0 and no more than 9999.99.",
      });
    }

    const parsedDate = parseDate(date);

    if (!parsedDate) {
      return res.status(400).json({
        success: false,
        message: "A valid date is required.",
      });
    }

    const placement = await prisma.practicumPlacement.findUnique({
      where: { id: Number(practicumId) },
    });

    if (!placement) {
      return res.status(404).json({
        success: false,
        message: "Practicum placement not found.",
      });
    }

    if (placement.status === "CANCELLED") {
      return res.status(400).json({
        success: false,
        message: "Hours cannot be submitted for a cancelled placement.",
      });
    }

    const hourLog = await prisma.practicumHourLog.create({
      data: {
        practicumId: Number(practicumId),
        date: parsedDate,
        hours: numericHours,
        activity: activity || null,
        notes: notes || null,
        approvalStatus: "PENDING",
      },
    });

    return res.status(201).json({
      success: true,
      message: "Practicum hours submitted for approval.",
      data: hourLog,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/practicum/hours/:id/review
exports.reviewPracticumHourLog = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, reviewedById } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid hour log ID.",
      });
    }

    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be APPROVED or REJECTED.",
      });
    }

    if (!isValidId(reviewedById)) {
      return res.status(400).json({
        success: false,
        message: "A valid reviewing staff ID is required.",
      });
    }

    const [existingLog, reviewer] = await Promise.all([
      prisma.practicumHourLog.findUnique({
        where: { id: Number(id) },
      }),
      prisma.staff.findUnique({
        where: { id: Number(reviewedById) },
        select: { id: true },
      }),
    ]);

    if (!existingLog) {
      return res.status(404).json({
        success: false,
        message: "Practicum hour log not found.",
      });
    }

    if (!reviewer) {
      return res.status(404).json({
        success: false,
        message: "Reviewing staff member not found.",
      });
    }

    if (existingLog.approvalStatus !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "This hour log has already been reviewed.",
      });
    }

    const updatedLog = await prisma.$transaction(async (tx) => {
      const updated = await tx.practicumHourLog.update({
        where: { id: Number(id) },
        data: {
          approvalStatus: status,
          reviewedById: Number(reviewedById),
          reviewedAt: new Date(),
        },
        include: {
         reviewedBy: {
  select: {
    id: true,
    name: true,
    staffCode: true,
    designation: true,
  },
},
        },
      });

      await updateCompletedHours(tx, existingLog.practicumId);

      return updated;
    });

    return res.status(200).json({
      success: true,
      message:
        status === "APPROVED"
          ? "Practicum hours approved successfully."
          : "Practicum hours rejected successfully.",
      data: updatedLog,
    });
  } catch (error) {
    next(error);
  }
};
