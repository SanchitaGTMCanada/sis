
const prisma = require("../config/prisma");

// Get all programs
const getPrograms = async (req, res, next) => {
  try {
    const programs = await prisma.program.findMany({
      include: {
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
          },
        },
      },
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

    if (!name || !code || !durationYears || !departmentId) {
      return res.status(400).json({
        success: false,
        message: "Name, code, duration and department are required.",
      });
    }

    const parsedDuration = Number(durationYears);
    const parsedDepartmentId = Number(departmentId);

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

    const existingProgram = await prisma.program.findUnique({
      where: { code: code.trim() },
    });

    if (existingProgram) {
      return res.status(409).json({
        success: false,
        message: "A program with this code already exists.",
      });
    }

    const program = await prisma.program.create({
      data: {
        name: name.trim(),
        code: code.trim(),
        durationYears: parsedDuration,
        departmentId: parsedDepartmentId,
      },
      include: {
        department: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: "Program created successfully.",
      data: program,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPrograms,
  createProgram,
};
