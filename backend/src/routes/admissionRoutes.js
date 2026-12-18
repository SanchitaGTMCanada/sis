
const express = require("express");

const {
  getAdmissions,
  getAdmissionById,
  createAdmission,
  updateAdmission,
  updateAdmissionStatus,
  uploadAdmissionDocument,
  getAdmissionDocuments,
  downloadAdmissionDocument,
  deleteAdmissionDocument,
  issueAdmissionOffer,
  respondToAdmissionOffer,
} = require("../controllers/admissionController");

const admissionUpload = require("../middleware/admissionUpload");

const router = express.Router();

// ==========================================
// ADMISSION MANAGEMENT
// ==========================================

// Get all admissions with search, filters and pagination
router.get("/", getAdmissions);

// Create a new admission application
router.post("/", createAdmission);

// Get a single admission
router.get("/:id", getAdmissionById);

// Update applicant details
router.put("/:id", updateAdmission);

// Update application status
router.patch("/:id/status", updateAdmissionStatus);

// ==========================================
// ADMISSION DOCUMENT MANAGEMENT
// ==========================================

// Upload a document
router.post(
  "/:id/documents",
  admissionUpload.single("document"),
  uploadAdmissionDocument
);

// Get all documents for an admission
router.get("/:id/documents", getAdmissionDocuments);

// Download a document
router.get(
  "/:id/documents/:documentId/download",
  downloadAdmissionDocument
);

// Delete a document
router.delete(
  "/:id/documents/:documentId",
  deleteAdmissionDocument
);

// ==========================================
// ADMISSION OFFER MANAGEMENT
// ==========================================

// Issue or reissue an offer
router.patch("/:id/offer", issueAdmissionOffer);

// Applicant accepts or declines an offer
router.patch(
  "/:id/offer-response",
  respondToAdmissionOffer
);

module.exports = router;
