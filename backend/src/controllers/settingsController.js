
const prisma = require("../config/prisma");

// ==========================================
// GET ALL SETTINGS
// GET /api/settings
// ==========================================

exports.getSettings = async (req, res) => {
  try {
    const settings = await prisma.systemSetting.findMany({
      orderBy: [
        { category: "asc" },
        { key: "asc" },
      ],
    });

    return res.status(200).json({
      success: true,
      count: settings.length,
      data: settings,
    });
  } catch (error) {
    console.error("Get settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch settings",
    });
  }
};

// ==========================================
// GET SETTINGS BY CATEGORY
// GET /api/settings/:category
// ==========================================

exports.getSettingsByCategory = async (req, res) => {
  try {
    const category = req.params.category.trim().toUpperCase();

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Settings category is required",
      });
    }

    const settings = await prisma.systemSetting.findMany({
      where: { category },
      orderBy: { key: "asc" },
    });

    return res.status(200).json({
      success: true,
      count: settings.length,
      data: settings,
    });
  } catch (error) {
    console.error("Get category settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch category settings",
    });
  }
};

// ==========================================
// CREATE / UPDATE SETTINGS
// PUT /api/settings
// ==========================================

exports.upsertSettings = async (req, res) => {
  try {
    const { settings } = req.body;

    if (!Array.isArray(settings) || settings.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a non-empty settings array",
      });
    }

    const keys = new Set();

    for (const setting of settings) {
      if (
        !setting ||
        typeof setting.key !== "string" ||
        !setting.key.trim() ||
        typeof setting.category !== "string" ||
        !setting.category.trim() ||
        !Object.prototype.hasOwnProperty.call(setting, "value")
      ) {
        return res.status(400).json({
          success: false,
          message: "Every setting must contain a key, category and value",
        });
      }

      const key = setting.key.trim();

      if (key.length > 100 || setting.category.trim().length > 50) {
        return res.status(400).json({
          success: false,
          message: "Setting key or category exceeds the allowed length",
        });
      }

      if (keys.has(key)) {
        return res.status(400).json({
          success: false,
          message: `Duplicate setting key: ${key}`,
        });
      }

      keys.add(key);

      if (
        setting.description !== undefined &&
        setting.description !== null &&
        (typeof setting.description !== "string" ||
          setting.description.length > 255)
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid description for setting: ${key}`,
        });
      }
    }

    const savedSettings = await prisma.$transaction(
      settings.map((setting) => {
        const key = setting.key.trim();

        return prisma.systemSetting.upsert({
          where: { key },
          update: {
            value: setting.value,
            category: setting.category.trim().toUpperCase(),
            ...(setting.description !== undefined && {
              description: setting.description?.trim() || null,
            }),
          },
          create: {
            key,
            value: setting.value,
            category: setting.category.trim().toUpperCase(),
            description: setting.description?.trim() || null,
          },
        });
      })
    );

    return res.status(200).json({
      success: true,
      message: "Settings saved successfully",
      count: savedSettings.length,
      data: savedSettings,
    });
  } catch (error) {
    console.error("Save settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save settings",
    });
  }
};
