
const express = require("express");

const {
  getStaff,
  getStaffById,
  createStaff,
  updateStaff,
  toggleStaffStatus,
  deleteStaff,
} = require("../controllers/staffController");

const router = express.Router();

router.get("/", getStaff);
router.get("/:id", getStaffById);
router.post("/", createStaff);
router.put("/:id", updateStaff);
router.patch("/:id/status", toggleStaffStatus);
router.delete("/:id", deleteStaff);

module.exports = router;
