const express = require("express");

const {
  getPracticumRequirements,
  getPracticumRequirementById,
  createPracticumRequirement,
  updatePracticumRequirement,
  deletePracticumRequirement,

  getPracticumPlacements,
  getPracticumPlacementById,
  createPracticumPlacement,
  updatePracticumPlacement,
  deletePracticumPlacement,

  getPracticumCompletionApprovals,
  getPracticumCompletionEligibility,
  requestPracticumCompletion,
  reviewPracticumCompletion,
} = require("../controllers/practicumController");

const router = express.Router();

// ==========================================
// PRACTICUM REQUIREMENTS
// ==========================================

router.get("/requirements", getPracticumRequirements);
router.get("/requirements/:id", getPracticumRequirementById);
router.post("/requirements", createPracticumRequirement);
router.put("/requirements/:id", updatePracticumRequirement);
router.delete("/requirements/:id", deletePracticumRequirement);

// ==========================================
// STUDENT PRACTICUM PLACEMENTS
// ==========================================

router.get("/placements", getPracticumPlacements);

// Keep specific routes before /placements/:id.
router.get(
  "/placements/:id/completion-eligibility",
  getPracticumCompletionEligibility
);
router.post(
  "/placements/:id/completion-request",
  requestPracticumCompletion
);

router.get("/placements/:id", getPracticumPlacementById);
router.post("/placements", createPracticumPlacement);
router.put("/placements/:id", updatePracticumPlacement);
router.delete("/placements/:id", deletePracticumPlacement);

// ==========================================
// PRACTICUM COMPLETION APPROVALS
// ==========================================

// Optional query filters:
// ?status=PENDING | APPROVED | REJECTED
// ?studentId=1
// ?programId=1
router.get("/approvals", getPracticumCompletionApprovals);
router.patch("/approvals/:id/review", reviewPracticumCompletion);

module.exports = router;
