
const express = require("express");

const {
  getSettings,
  getSettingsByCategory,
  upsertSettings,
} = require("../controllers/settingsController");

const router = express.Router();

router.get("/", getSettings);
router.get("/:category", getSettingsByCategory);
router.put("/", upsertSettings);

module.exports = router;
