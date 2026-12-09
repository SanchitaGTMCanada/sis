
const prisma = require("../config/prisma");

// Shared fields returned with a program
const programInclude = {
  department: {
    select: {
      id: true,
      name: true,
      code: true,
    },
  },
  _count: {
    select: {
      students: true,
      admissions: true,
    },
  },
};

// Get all programs
const getPrograms = async (req, res, next) => {
  try {
    const programs = await prisma.program.findMany({
      include: programInclude,
      orderBy: {
        name: "asc",
      },
    });

    res.status(200).json({
      success: true,
      count: programs.length,
      data: programs,
    });
  } catch (error) {
    next(error);
  }
};

// Create a program
const createProgram = async (req, res, next) => {
  try {
    const { name, code, durationYears, departmentId } = req.body;

    if (
      !name?.trim() ||
      !code?.trim() ||
      durationYears === undefined ||
      durationYears === "" ||
      departmentId === undefined ||
      departmentId === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, code, duration and department are required.",
      });
    }

    const parsedDuration = Number(durationYears);
    const parsedDepartmentId = Number(departmentId);
    const normalizedCode = code.trim().toUpperCase();

    if (
      !Number.isInteger(parsedDuration) ||
      parsedDuration <= 0 ||
      !Number.isInteger(parsedDepartmentId) ||
      parsedDepartmentId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Duration and department ID must be valid positive integers.",
      });
    }

    const department = await prisma.department.findUnique({
      where: { id: parsedDepartmentId },
    });

    if (!department) {
      return res.status(404).json({
        success: false,
        message: "Department not found.",
      });
    }

    const program = await prisma.program.create({
      data: {
        name: name.trim(),
        code: normalizedCode,
        durationYears: parsedDuration,
        departmentId: parsedDepartmentId,
      },
      include: programInclude,
    });

    res.status(201).json({
      success: true,
      message: "Program created successfully.",
      data: program,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A program with this code already exists.",
      });
    }

    next(error);
  }
};

// Update a program
const updateProgram = async (req, res, next) => {
  try {
    const programId = Number(req.params.id);

    if (!Number.isInteger(programId) || programId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid program ID.",
      });
    }

    const existingProgram = await prisma.program.findUnique({
      where: { id: programId },
    });

    if (!existingProgram) {
      return res.status(404).json({
        success: false,
        message: "Program not found.",
      });
    }

    const { name, code, durationYears, departmentId } = req.body;
    const data = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Program name cannot be empty.",
        });
      }

      data.name = name.trim();
    }

    if (code !== undefined) {
      if (typeof code !== "string" || !code.trim()) {
        return res.status(400).json({
          success: false,
          message: "Program code cannot be empty.",
        });
      }

      data.code = code.trim().toUpperCase();
    }

    if (durationYears !== undefined) {
      const parsedDuration = Number(durationYears);

      if (!Number.isInteger(parsedDuration) || parsedDuration <= 0) {
        return res.status(400).json({
          success: false,
          message: "Duration must be a positive integer.",
        });
      }

      data.durationYears = parsedDuration;
    }

    if (departmentId !== undefined) {
      const parsedDepartmentId = Number(departmentId);

      if (
        !Number.isInteger(parsedDepartmentId) ||
        parsedDepartmentId <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid department ID.",
        });
      }

      const department = await prisma.department.findUnique({
        where: { id: parsedDepartmentId },
      });

      if (!department) {
        return res.status(404).json({
          success: false,
          message: "Department not found.",
        });
      }

      data.departmentId = parsedDepartmentId;
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    const updatedProgram = await prisma.program.update({
      where: { id: programId },
      data,
      include: programInclude,
    });

    res.status(200).json({
      success: true,
      message: "Program updated successfully.",
      data: updatedProgram,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A program with this code already exists.",
      });
    }

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Program not found.",
      });
    }

    next(error);
  }
};

// Delete a program
const deleteProgram = async (req, res, next) => {
  try {
    const programId = Number(req.params.id);

    if (!Number.isInteger(programId) || programId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid program ID.",
      });
    }

    const program = await prisma.program.findUnique({
      where: { id: programId },
      include: {
        _count: {
          select: {
            students: true,
            admissions: true,
          },
        },
      },
    });

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Program not found.",
      });
    }

    if (program._count.students > 0 || program._count.admissions > 0) {
      return res.status(409).json({
        success: false,
        message: "This program cannot be deleted because students or admissions are linked to it.",
        data: {
          students: program._count.students,
          admissions: program._count.admissions,
        },
      });
    }

    await prisma.program.delete({
      where: { id: programId },
    });

    res.status(200).json({
      success: true,
      message: "Program deleted successfully.",
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Program not found.",
      });
    }

    next(error);
  }
};

module.exports = {
  getPrograms,
  createProgram,
  updateProgram,
  deleteProgram,
};
