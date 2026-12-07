
const prisma = require("../config/prisma");

// GET ALL STUDENTS
const getStudents = async (req, res, next) => {
  try {
    const { search, status, programId } = req.query;

    const where = {};

    if (status === "active") {
      where.isActive = true;
    } else if (status === "inactive") {
      where.isActive = false;
    }

    if (programId) {
      const parsedProgramId = Number(programId);

      if (!Number.isInteger(parsedProgramId) || parsedProgramId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid program ID.",
        });
      }

      where.programId = parsedProgramId;
    }

    if (search && search.trim()) {
      const term = search.trim();

      where.OR = [
        { studentNumber: { contains: term } },
        { firstName: { contains: term } },
        { lastName: { contains: term } },
        { email: { contains: term } },
      ];
    }

    const students = await prisma.student.findMany({
      where,
      include: {
        program: {
          select: {
            id: true,
            name: true,
            code: true,
            department: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE STUDENT
const getStudentById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        program: {
          include: {
            department: true,
          },
        },
      },
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

// CREATE STUDENT
const createStudent = async (req, res, next) => {
  try {
    const {
      studentNumber,
      firstName,
      lastName,
      email,
      phone,
      dateOfBirth,
      gender,
      address,
      admissionDate,
      programId,
    } = req.body;

    if (
      !studentNumber?.trim() ||
      !firstName?.trim() ||
      !lastName?.trim() ||
      !email?.trim() ||
      !programId
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Student number, first name, last name, email and program are required.",
      });
    }

    const parsedProgramId = Number(programId);

    if (!Number.isInteger(parsedProgramId) || parsedProgramId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid program ID.",
      });
    }

    const program = await prisma.program.findUnique({
      where: { id: parsedProgramId },
    });

    if (!program) {
      return res.status(404).json({
        success: false,
        message: "Selected program not found.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingStudent = await prisma.student.findFirst({
      where: {
        OR: [
          { studentNumber: studentNumber.trim() },
          { email: normalizedEmail },
        ],
      },
    });

    if (existingStudent) {
      return res.status(409).json({
        success: false,
        message: "Student number or email already exists.",
      });
    }

    const parsedDateOfBirth = dateOfBirth
      ? new Date(dateOfBirth)
      : null;

    const parsedAdmissionDate = admissionDate
      ? new Date(admissionDate)
      : undefined;

    if (
      parsedDateOfBirth &&
      Number.isNaN(parsedDateOfBirth.getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid date of birth.",
      });
    }

    if (
      parsedAdmissionDate &&
      Number.isNaN(parsedAdmissionDate.getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid admission date.",
      });
    }

    const student = await prisma.student.create({
      data: {
        studentNumber: studentNumber.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: normalizedEmail,
        phone: phone?.trim() || null,
        dateOfBirth: parsedDateOfBirth,
        gender: gender?.trim() || null,
        address: address?.trim() || null,
        admissionDate: parsedAdmissionDate,
        programId: parsedProgramId,
      },
      include: {
        program: {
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
      message: "Student created successfully.",
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
};
