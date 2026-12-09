
const express = require("express");

const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getTaskStaff,
} = require("../controllers/taskController");

const router = express.Router();

router.get("/", getTasks);
router.get("/staff", getTaskStaff);
router.get("/:id", getTaskById);
router.post("/", createTask);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

module.exports = router;
