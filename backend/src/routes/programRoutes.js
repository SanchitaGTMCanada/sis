
const express = require("express");

const {
  getPrograms,
  createProgram,
} = require("../controllers/programController");

const router = express.Router();

router.get("/", getPrograms);
router.post("/", createProgram);

module.exports = router;
