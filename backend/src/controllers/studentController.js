
const prisma = require("../config/prisma");

const studentInclude = {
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
};

// GET ALL STUDENTS
const getStudents = async (req, res, next) => {
  try {
    const { search, status, programId } = req.query;
    const where = {};

    if (status === "active") where.isActive = true;
    else if (status === "inactive") where.isActive = false;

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

    if (search?.trim()) {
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
      include: studentInclude,
      orderBy: { createdAt: "desc" },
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
          include: { department: true },
        },
      },
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    res.status(200).json({ success: true, data: student });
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
        message: "Student number, first name, last name, email and program are required.",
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

    const parsedDateOfBirth = dateOfBirth ? new Date(dateOfBirth) : null;
    const parsedAdmissionDate = admissionDate ? new Date(admissionDate) : undefined;

    if (
      (parsedDateOfBirth && Number.isNaN(parsedDateOfBirth.getTime())) ||
      (parsedAdmissionDate && Number.isNaN(parsedAdmissionDate.getTime()))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid date provided.",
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
      include: studentInclude,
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

// UPDATE STUDENT
const updateStudent = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid student ID.",
      });
    }

    const existingStudent = await prisma.student.findUnique({
      where: { id },
    });

    if (!existingStudent) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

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
      isActive,
    } = req.body;

    const data = {};

    if (studentNumber !== undefined) {
      if (typeof studentNumber !== "string" || !studentNumber.trim()) {
        return res.status(400).json({
          success: false,
          message: "Student number cannot be empty.",
        });
      }
      data.studentNumber = studentNumber.trim();
    }

    if (firstName !== undefined) {
      if (typeof firstName !== "string" || !firstName.trim()) {
        return res.status(400).json({
          success: false,
          message: "First name cannot be empty.",
        });
      }
      data.firstName = firstName.trim();
    }

    if (lastName !== undefined) {
      if (typeof lastName !== "string" || !lastName.trim()) {
        return res.status(400).json({
          success: false,
          message: "Last name cannot be empty.",
        });
      }
      data.lastName = lastName.trim();
    }

    if (email !== undefined) {
      if (typeof email !== "string" || !email.trim()) {
        return res.status(400).json({
          success: false,
          message: "Email cannot be empty.",
        });
      }
      data.email = email.trim().toLowerCase();
    }

    if (phone !== undefined) data.phone = phone?.trim() || null;
    if (gender !== undefined) data.gender = gender?.trim() || null;
    if (address !== undefined) data.address = address?.trim() || null;

    if (dateOfBirth !== undefined) {
      const date = dateOfBirth ? new Date(dateOfBirth) : null;

      if (date && Number.isNaN(date.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid date of birth.",
        });
      }

      data.dateOfBirth = date;
    }

    if (admissionDate !== undefined) {
      const date = admissionDate ? new Date(admissionDate) : null;

      if (date && Number.isNaN(date.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid admission date.",
        });
      }

      data.admissionDate = date;
    }

    if (programId !== undefined) {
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

      data.programId = parsedProgramId;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "isActive must be true or false.",
        });
      }

      data.isActive = isActive;
    }

    const duplicate = await prisma.student.findFirst({
      where: {
        id: { not: id },
        OR: [
          ...(data.studentNumber ? [{ studentNumber: data.studentNumber }] : []),
          ...(data.email ? [{ email: data.email }] : []),
        ],
      },
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: "Student number or email already exists.",
      });
    }

    const student = await prisma.student.update({
      where: { id },
      data,
      include: studentInclude,
    });

    res.status(200).json({
      success: true,
      message: "Student updated successfully.",
      data: student,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Student number or email already exists.",
      });
    }
    next(error);
  }
};

// DELETE STUDENT
const deleteStudent = async (req, res, next) => {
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
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    try {
      await prisma.student.delete({ where: { id } });
    } catch (error) {
      if (error.code === "P2003" || error.code === "P2014") {
        return res.status(409).json({
          success: false,
          message: "This student has linked records and cannot be deleted.",
        });
      }
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Student deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
