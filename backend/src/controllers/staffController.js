
const prisma = require("../config/prisma");

// GET ALL STAFF
exports.getStaff = async (req, res) => {
  try {
    const { search, departmentId, role, status } = req.query;

    const where = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { staffCode: { contains: search } },
      ];
    }

    if (departmentId) {
      where.departmentId = Number(departmentId);
    }

    if (role) {
      where.staffRole = role;
    }

    if (status === "active") {
      where.isActive = true;
    } else if (status === "inactive") {
      where.isActive = false;
    }

    const staff = await prisma.staff.findMany({
      where,
      include: {
        department: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      count: staff.length,
      data: staff,
    });
  } catch (error) {
    console.error("Get staff error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch staff members",
    });
  }
};

// GET SINGLE STAFF MEMBER
exports.getStaffById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const staff = await prisma.staff.findUnique({
      where: { id },
      include: {
        department: true,
      },
    });

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: staff,
    });
  } catch (error) {
    console.error("Get staff details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch staff details",
    });
  }
};

// CREATE STAFF MEMBER
exports.createStaff = async (req, res) => {
  try {
    const {
      staffCode,
      name,
      email,
      phone,
      designation,
      staffRole,
      departmentId,
      joinedDate,
      isActive,

      // NEW FACULTY FIELDS
      qualification,
      specialization,
      experience,
      biography,
    } = req.body;

    if (
      !staffCode ||
      !name ||
      !email ||
      !designation ||
      !staffRole ||
      !departmentId
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required staff details",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const department = await prisma.department.findUnique({
      where: {
        id: Number(departmentId),
      },
    });

    if (!department) {
      return res.status(400).json({
        success: false,
        message: "Selected department does not exist",
      });
    }

    const existingStaff = await prisma.staff.findFirst({
      where: {
        OR: [
          { staffCode: staffCode.trim() },
          { email: normalizedEmail },
        ],
      },
    });

    if (existingStaff) {
      return res.status(409).json({
        success: false,
        message: "Staff code or email already exists",
      });
    }

    const staff = await prisma.staff.create({
      data: {
        staffCode: staffCode.trim(),
        name: name.trim(),
        email: normalizedEmail,
        phone: phone?.trim() || null,
        designation: designation.trim(),
        staffRole: staffRole.trim(),
        departmentId: Number(departmentId),
        joinedDate: joinedDate ? new Date(joinedDate) : new Date(),
        isActive: isActive !== undefined ? Boolean(isActive) : true,

        // NEW FACULTY INFORMATION
        qualification: qualification?.trim() || null,
        specialization: specialization?.trim() || null,
        experience:
          experience !== undefined && experience !== null
            ? Number(experience)
            : null,
        biography: biography?.trim() || null,
      },
      include: {
        department: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Staff member created successfully",
      data: staff,
    });
  } catch (error) {
    console.error("Create staff error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Staff code or email already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create staff member",
    });
  }
};

// UPDATE STAFF MEMBER
exports.updateStaff = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const existingStaff = await prisma.staff.findUnique({
      where: { id },
    });

    if (!existingStaff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    const {
      staffCode,
      name,
      email,
      phone,
      designation,
      staffRole,
      departmentId,
      joinedDate,
      isActive,

      // NEW FACULTY FIELDS
      qualification,
      specialization,
      experience,
      biography,
    } = req.body;

    if (departmentId !== undefined) {
      const department = await prisma.department.findUnique({
        where: { id: Number(departmentId) },
      });

      if (!department) {
        return res.status(400).json({
          success: false,
          message: "Selected department does not exist",
        });
      }
    }

    const staff = await prisma.staff.update({
      where: { id },
      data: {
        ...(staffCode !== undefined && {
          staffCode: staffCode.trim(),
        }),

        ...(name !== undefined && {
          name: name.trim(),
        }),

        ...(email !== undefined && {
          email: email.trim().toLowerCase(),
        }),

        ...(phone !== undefined && {
          phone: phone?.trim() || null,
        }),

        ...(designation !== undefined && {
          designation: designation.trim(),
        }),

        ...(staffRole !== undefined && {
          staffRole: staffRole.trim(),
        }),

        ...(departmentId !== undefined && {
          departmentId: Number(departmentId),
        }),

        ...(joinedDate !== undefined && {
          joinedDate: new Date(joinedDate),
        }),

        ...(isActive !== undefined && {
          isActive: Boolean(isActive),
        }),

        // NEW FACULTY INFORMATION
        ...(qualification !== undefined && {
          qualification: qualification?.trim() || null,
        }),

        ...(specialization !== undefined && {
          specialization: specialization?.trim() || null,
        }),

        ...(experience !== undefined && {
          experience:
            experience !== null && experience !== ""
              ? Number(experience)
              : null,
        }),

        ...(biography !== undefined && {
          biography: biography?.trim() || null,
        }),
      },
      include: {
        department: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Staff member updated successfully",
      data: staff,
    });
  } catch (error) {
    console.error("Update staff error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Staff code or email already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update staff member",
    });
  }
};

// ACTIVATE / DEACTIVATE STAFF
exports.toggleStaffStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const existingStaff = await prisma.staff.findUnique({
      where: { id },
    });

    if (!existingStaff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    const staff = await prisma.staff.update({
      where: { id },
      data: {
        isActive: !existingStaff.isActive,
      },
      include: {
        department: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: `Staff member ${
        staff.isActive ? "activated" : "deactivated"
      } successfully`,
      data: staff,
    });
  } catch (error) {
    console.error("Toggle staff status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update staff status",
    });
  }
};

// DELETE STAFF MEMBER
exports.deleteStaff = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff ID",
      });
    }

    const existingStaff = await prisma.staff.findUnique({
      where: { id },
    });

    if (!existingStaff) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    await prisma.staff.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Staff member deleted successfully",
    });
  } catch (error) {
    console.error("Delete staff error:", error);

    if (error.code === "P2003" || error.code === "P2014") {
      return res.status(409).json({
        success: false,
        message:
          "This staff member is linked to other records and cannot be deleted.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to delete staff member",
    });
  }
};
