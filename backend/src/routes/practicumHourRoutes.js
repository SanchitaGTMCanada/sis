
const express = require("express");

const {
  getPracticumHourLogs,
  createPracticumHourLog,
  reviewPracticumHourLog,
} = require("../controllers/practicumHourController");

const router = express.Router();

router.get(
  "/placements/:practicumId/hours",
  getPracticumHourLogs
);

router.post(
  "/placements/:practicumId/hours",
  createPracticumHourLog
);

router.patch(
  "/hours/:id/review",
  reviewPracticumHourLog
);

module.exports = router;
