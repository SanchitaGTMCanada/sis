
const prisma = require("../config/prisma");
const crypto = require("crypto");
const fs = require("fs/promises");
const path = require("path");

const VALID_STATUSES = [
  "PENDING",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
  "WAITLISTED",
];

const VALID_OFFER_RESPONSES = ["ACCEPTED", "DECLINED"];

const DOCUMENT_TYPES = [
  "IDENTIFICATION",
  "ACADEMIC_TRANSCRIPT",
  "CERTIFICATE",
  "RESUME",
  "OTHER",
];

// ==========================================
// HELPERS
// ==========================================

const generateApplicationNumber = () => {
  const year = new Date().getFullYear();
  const uniqueCode = crypto.randomBytes(4).toString("hex").toUpperCase();

  return `PI-ADM-${year}-${uniqueCode}`;
};

const getUploadRoot = () =>
  path.resolve(process.cwd(), "uploads", "admissions");

const getSafeDocumentPath = (filePath) => {
  const root = getUploadRoot();
  const resolvedPath = path.resolve(filePath);
  const relativePath = path.relative(root, resolvedPath);

  if (
    !relativePath ||
    relativePath.startsWith("..") ||
    path.isAbsolute(relativePath)
  ) {
    throw new Error("Invalid document path.");
  }

  return resolvedPath;
};

const parseOptionalDate = (value) => {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid date provided.");
  }

  return date;
};

const optionalString = (value) => {
  if (value === undefined) return undefined;
  if (value === null) return null;

  return String(value).trim() || null;
};

const getApplicantData = (body) => {
  const fields = [
    "applicantName",
    "email",
    "phone",
    "dateOfBirth",
    "gender",
    "address",
    "city",
    "province",
    "postalCode",
    "country",
    "previousInstitution",
    "highestEducation",
    "graduationYear",
    "intakeName",
  ];

  const data = {};

  fields.forEach((field) => {
    if (body[field] !== undefined) {
      data[field] = optionalString(body[field]);
    }
  });

  if (body.dateOfBirth !== undefined) {
    data.dateOfBirth = parseOptionalDate(body.dateOfBirth);
  }

  if (body.graduationYear !== undefined) {
    if (body.graduationYear === "" || body.graduationYear === null) {
      data.graduationYear = null;
    } else {
      const year = Number(body.graduationYear);

      if (!Number.isInteger(year)) {
        throw new Error("Graduation year must be a valid year.");
      }

      data.graduationYear = year;
    }
  }

  if (body.programId !== undefined) {
    data.programId =
      body.programId === "" || body.programId === null
        ? null
        : Number(body.programId);

    if (
      data.programId !== null &&
      (!Number.isInteger(data.programId) || data.programId <= 0)
    ) {
      throw new Error("Invalid program ID.");
    }
  }

  if (body.academicTermId !== undefined) {
    data.academicTermId =
      body.academicTermId === "" || body.academicTermId === null
        ? null
        : Number(body.academicTermId);

    if (
      data.academicTermId !== null &&
      (!Number.isInteger(data.academicTermId) ||
        data.academicTermId <= 0)
    ) {
      throw new Error("Invalid academic term ID.");
    }
  }

  return data;
};

const getChangedBy = (req) => {
  return typeof req.body.changedBy === "string"
    ? req.body.changedBy.trim() || null
    : null;
};

// ==========================================
// GET ALL ADMISSIONS
// ==========================================

exports.getAdmissions = async (req, res) => {
  try {
    const {
      search,
      status,
      programId,
      academicTermId,
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));

    const where = {};

    if (status && status !== "ALL") {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid admission status.",
        });
      }

      where.status = status;
    }

    if (programId) {
      const id = Number(programId);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid program ID.",
        });
      }

      where.programId = id;
    }

    if (academicTermId) {
      const id = Number(academicTermId);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid academic term ID.",
        });
      }

      where.academicTermId = id;
    }

    if (search && search.trim()) {
      const keyword = search.trim();

      where.OR = [
        { applicationNumber: { contains: keyword } },
        { applicantName: { contains: keyword } },
        { email: { contains: keyword } },
        { phone: { contains: keyword } },
      ];
    }

    const [admissions, total] = await prisma.$transaction([
      prisma.admission.findMany({
        where,
        include: {
          program: {
            include: {
              department: true,
            },
          },
          academicTerm: true,
          _count: {
            select: {
              documents: true,
              history: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip: (currentPage - 1) * pageSize,
        take: pageSize,
      }),

      prisma.admission.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      data: admissions,
      pagination: {
        total,
        page: currentPage,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error("Get admissions error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve admissions.",
    });
  }
};

// ==========================================
// GET SINGLE ADMISSION
// ==========================================

exports.getAdmissionById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid admission ID.",
      });
    }

    const admission = await prisma.admission.findUnique({
      where: { id },
      include: {
        program: {
          include: {
            department: true,
          },
        },
        academicTerm: true,
        documents: {
          select: {
            id: true,
            documentType: true,
            originalName: true,
            mimeType: true,
            fileSize: true,
            uploadedAt: true,
          },
          orderBy: {
            uploadedAt: "desc",
          },
        },
        history: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!admission) {
      return res.status(404).json({
        success: false,
        message: "Admission not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: admission,
    });
  } catch (error) {
    console.error("Get admission error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve admission.",
    });
  }
};

// ==========================================
// CREATE ADMISSION
// ==========================================

exports.createAdmission = async (req, res) => {
  try {
    const { applicantName, email } = req.body;

    if (
      typeof applicantName !== "string" ||
      !applicantName.trim() ||
      typeof email !== "string" ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Applicant name and email are required.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    const applicantData = getApplicantData(req.body);

    const admission = await prisma.admission.create({
      data: {
        ...applicantData,
        applicantName: applicantName.trim(),
        email: email.trim().toLowerCase(),
        applicationNumber: generateApplicationNumber(),
        history: {
          create: {
            previousStatus: null,
            newStatus: "PENDING",
            action: "APPLICATION_CREATED",
            note: "New admission application created.",
            changedBy: getChangedBy(req),
          },
        },
      },
      include: {
        program: true,
        academicTerm: true,
        history: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Admission application created successfully.",
      data: admission,
    });
  } catch (error) {
    console.error("Create admission error:", error);

    if (error.message === "Invalid date provided." ||
        error.message === "Graduation year must be a valid year." ||
        error.message === "Invalid program ID." ||
        error.message === "Invalid academic term ID.") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error.code === "P2003") {
      return res.status(400).json({
        success: false,
        message: "Selected program or academic term does not exist.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create admission application.",
    });
  }
};

// ==========================================
// UPDATE ADMISSION DETAILS
// ==========================================

exports.updateAdmission = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid admission ID.",
      });
    }

    const existing = await prisma.admission.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Admission not found.",
      });
    }

    const data = getApplicantData(req.body);

    if (req.body.applicantName !== undefined) {
      if (
        typeof req.body.applicantName !== "string" ||
        !req.body.applicantName.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Applicant name cannot be empty.",
        });
      }

      data.applicantName = req.body.applicantName.trim();
    }

    if (req.body.email !== undefined) {
      if (
        typeof req.body.email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.body.email.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid email address.",
        });
      }

      data.email = req.body.email.trim().toLowerCase();
    }

    const updated = await prisma.admission.update({
      where: { id },
      data,
      include: {
        program: true,
        academicTerm: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Admission updated successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Update admission error:", error);

    if (
      error.message === "Invalid date provided." ||
      error.message === "Graduation year must be a valid year." ||
      error.message === "Invalid program ID." ||
      error.message === "Invalid academic term ID."
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error.code === "P2003") {
      return res.status(400).json({
        success: false,
        message: "Selected program or academic term does not exist.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update admission.",
    });
  }
};

// ==========================================
// UPDATE ADMISSION STATUS
// ==========================================

exports.updateAdmissionStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, note } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid admission ID.",
      });
    }

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid admission status.",
      });
    }

    const admission = await prisma.admission.findUnique({
      where: { id },
    });

    if (!admission) {
      return res.status(404).json({
        success: false,
        message: "Admission not found.",
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.admission.update({
        where: { id },
        data: { status },
      });

      await tx.admissionHistory.create({
        data: {
          admissionId: id,
          previousStatus: admission.status,
          newStatus: status,
          action: "STATUS_UPDATED",
          note: typeof note === "string" ? note.trim() || null : null,
          changedBy: getChangedBy(req),
        },
      });

      return result;
    });

    return res.status(200).json({
      success: true,
      message: "Admission status updated successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Update admission status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update admission status.",
    });
  }
};

// ==========================================
// UPLOAD ADMISSION DOCUMENT
// ==========================================

exports.uploadAdmissionDocument = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { documentType = "OTHER" } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      if (req.file) await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({
        success: false,
        message: "Invalid admission ID.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a document to upload.",
      });
    }

    if (!DOCUMENT_TYPES.includes(documentType)) {
      await fs.unlink(req.file.path).catch(() => {});

      return res.status(400).json({
        success: false,
        message: "Invalid document type.",
      });
    }

    const admission = await prisma.admission.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!admission) {
      await fs.unlink(req.file.path).catch(() => {});

      return res.status(404).json({
        success: false,
        message: "Admission not found.",
      });
    }

    const document = await prisma.admissionDocument.create({
      data: {
        admissionId: id,
        documentType,
        originalName: req.file.originalname,
        storedName: req.file.filename,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
        filePath: req.file.path,
      },
      select: {
        id: true,
        admissionId: true,
        documentType: true,
        originalName: true,
        mimeType: true,
        fileSize: true,
        uploadedAt: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Document uploaded successfully.",
      data: document,
    });
  } catch (error) {
    if (req.file) {
      await fs.unlink(req.file.path).catch(() => {});
    }

    console.error("Upload admission document error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload document.",
    });
  }
};

// ==========================================
// GET ADMISSION DOCUMENTS
// ==========================================

exports.getAdmissionDocuments = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid admission ID.",
      });
    }

    const admission = await prisma.admission.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!admission) {
      return res.status(404).json({
        success: false,
        message: "Admission not found.",
      });
    }

    const documents = await prisma.admissionDocument.findMany({
      where: { admissionId: id },
      select: {
        id: true,
        documentType: true,
        originalName: true,
        mimeType: true,
        fileSize: true,
        uploadedAt: true,
      },
      orderBy: {
        uploadedAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      data: documents,
    });
  } catch (error) {
    console.error("Get admission documents error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve admission documents.",
    });
  }
};

// ==========================================
// DOWNLOAD ADMISSION DOCUMENT
// ==========================================

exports.downloadAdmissionDocument = async (req, res) => {
  try {
    const admissionId = Number(req.params.id);
    const documentId = Number(req.params.documentId);

    if (
      !Number.isInteger(admissionId) ||
      admissionId <= 0 ||
      !Number.isInteger(documentId) ||
      documentId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid admission or document ID.",
      });
    }

    const document = await prisma.admissionDocument.findFirst({
      where: {
        id: documentId,
        admissionId,
      },
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    const safePath = getSafeDocumentPath(document.filePath);

    await fs.access(safePath);

    return res.download(safePath, document.originalName);
  } catch (error) {
    console.error("Download admission document error:", error);

    if (error.code === "ENOENT") {
      return res.status(404).json({
        success: false,
        message: "Document file could not be found.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to download document.",
    });
  }
};

// ==========================================
// DELETE ADMISSION DOCUMENT
// ==========================================

exports.deleteAdmissionDocument = async (req, res) => {
  try {
    const admissionId = Number(req.params.id);
    const documentId = Number(req.params.documentId);

    if (
      !Number.isInteger(admissionId) ||
      admissionId <= 0 ||
      !Number.isInteger(documentId) ||
      documentId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid admission or document ID.",
      });
    }

    const document = await prisma.admissionDocument.findFirst({
      where: {
        id: documentId,
        admissionId,
      },
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found.",
      });
    }

    await prisma.admissionDocument.delete({
      where: { id: documentId },
    });

    try {
      const safePath = getSafeDocumentPath(document.filePath);
      await fs.unlink(safePath);
    } catch (fileError) {
      console.error("Document file cleanup error:", fileError);
    }

    return res.status(200).json({
      success: true,
      message: "Document deleted successfully.",
    });
  } catch (error) {
    console.error("Delete admission document error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete document.",
    });
  }
};

// ==========================================
// ISSUE ADMISSION OFFER
// ==========================================

exports.issueAdmissionOffer = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { expiresAt, notes } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid admission ID.",
      });
    }

    const admission = await prisma.admission.findUnique({
      where: { id },
    });

    if (!admission) {
      return res.status(404).json({
        success: false,
        message: "Admission not found.",
      });
    }

    if (admission.status !== "APPROVED") {
      return res.status(400).json({
        success: false,
        message: "An offer can only be issued to an approved applicant.",
      });
    }

    if (admission.offerResponse === "ACCEPTED") {
      return res.status(400).json({
        success: false,
        message: "An accepted offer cannot be reissued.",
      });
    }

    let parsedExpiryDate = null;

    if (expiresAt) {
      parsedExpiryDate = new Date(expiresAt);

      if (
        Number.isNaN(parsedExpiryDate.getTime()) ||
        parsedExpiryDate <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "Offer expiry must be a valid future date.",
        });
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.admission.update({
        where: { id },
        data: {
          offerResponse: "PENDING",
          offerIssuedAt: new Date(),
          offerExpiresAt: parsedExpiryDate,
          offerResponseAt: null,
          offerNotes:
            typeof notes === "string" ? notes.trim() || null : null,
        },
      });

      await tx.admissionHistory.create({
        data: {
          admissionId: id,
          previousStatus: admission.status,
          newStatus: admission.status,
          action: "OFFER_ISSUED",
          note: "Admission offer issued.",
          changedBy: getChangedBy(req),
        },
      });

      return result;
    });

    return res.status(200).json({
      success: true,
      message: "Admission offer issued successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Issue admission offer error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to issue admission offer.",
    });
  }
};

// ==========================================
// APPLICANT ACCEPT / DECLINE OFFER
// ==========================================

exports.respondToAdmissionOffer = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { response } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid admission ID.",
      });
    }

    if (!VALID_OFFER_RESPONSES.includes(response)) {
      return res.status(400).json({
        success: false,
        message: "Response must be ACCEPTED or DECLINED.",
      });
    }

    const admission = await prisma.admission.findUnique({
      where: { id },
    });

    if (!admission) {
      return res.status(404).json({
        success: false,
        message: "Admission not found.",
      });
    }

    if (admission.offerResponse !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "There is no pending offer to respond to.",
      });
    }

    if (
      admission.offerExpiresAt &&
      admission.offerExpiresAt <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "The offer has expired.",
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.admission.updateMany({
        where: {
          id,
          offerResponse: "PENDING",
          OR: [
            { offerExpiresAt: null },
            { offerExpiresAt: { gt: new Date() } },
          ],
        },
        data: {
          offerResponse: response,
          offerResponseAt: new Date(),
        },
      });

      if (result.count === 0) {
        throw new Error("OFFER_NO_LONGER_AVAILABLE");
      }

      await tx.admissionHistory.create({
        data: {
          admissionId: id,
          previousStatus: admission.status,
          newStatus: admission.status,
          action: `OFFER_${response}`,
          note: `Applicant ${response.toLowerCase()} the admission offer.`,
          changedBy: "Applicant",
        },
      });

      return tx.admission.findUnique({
        where: { id },
      });
    });

    return res.status(200).json({
      success: true,
      message: `Offer ${response.toLowerCase()} successfully.`,
      data: updated,
    });
  } catch (error) {
    if (error.message === "OFFER_NO_LONGER_AVAILABLE") {
      return res.status(409).json({
        success: false,
        message: "The offer is expired or has already been answered.",
      });
    }

    console.error("Admission offer response error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to record offer response.",
    });
  }
};
