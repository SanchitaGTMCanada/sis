
const express = require("express");

const {
  getPrograms,
  createProgram,
  updateProgram,
  deleteProgram,
} = require("../controllers/programController");

const router = express.Router();

router.get("/", getPrograms);
router.post("/", createProgram);
router.put("/:id", updateProgram);
router.delete("/:id", deleteProgram);

module.exports = router;
