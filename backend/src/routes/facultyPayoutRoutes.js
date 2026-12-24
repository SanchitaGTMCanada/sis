
const express = require("express");
const router = express.Router();

const {
  getFacultyPayouts,
  getFacultyPayoutById,
  createFacultyPayout,
  updateFacultyPayout,
  updateFacultyPayoutStatus,
} = require("../controllers/facultyPayoutController");

router.get("/", getFacultyPayouts);
router.get("/:id", getFacultyPayoutById);
router.post("/", createFacultyPayout);
router.put("/:id", updateFacultyPayout);
router.patch("/:id/status", updateFacultyPayoutStatus);

module.exports = router;
