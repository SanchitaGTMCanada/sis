
const prisma = require("../config/prisma");

// GET: List faculty payouts with filters and summary totals
const getFacultyPayouts = async (req, res) => {
  try {
    const { search, staffId, month, year, status } = req.query;

    const where = {};

    if (staffId) where.staffId = Number(staffId);
    if (month) where.month = Number(month);
    if (year) where.year = Number(year);
    if (status) where.status = status.toUpperCase();

    if (search) {
      where.staff = {
        name: {
          contains: search,
        },
      };
    }

    const payouts = await prisma.facultyPayout.findMany({
      where,
      include: {
        staff: {
          select: {
            id: true,
            staffCode: true,
            name: true,
            email: true,
            designation: true,
            staffRole: true,
            department: {
              select: {
                id: true,
                name: true,
                code: true,
              },
            },
          },
        },
      },
      orderBy: [{ year: "desc" }, { month: "desc" }],
    });

    const totals = payouts.reduce(
      (result, payout) => {
        const amount = Number(payout.amount);

        result.totalAmount += amount;

        if (payout.status === "PAID") {
          result.paidAmount += amount;
        } else {
          result.pendingAmount += amount;
          result.pendingCount += 1;
        }

        return result;
      },
      {
        totalAmount: 0,
        paidAmount: 0,
        pendingAmount: 0,
        pendingCount: 0,
      }
    );

    res.status(200).json({
      success: true,
      count: payouts.length,
      totals,
      data: payouts,
    });
  } catch (error) {
    console.error("Get Faculty Payouts Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch faculty payouts",
    });
  }
};

// GET: Single payout
const getFacultyPayoutById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payout ID",
      });
    }

    const payout = await prisma.facultyPayout.findUnique({
      where: { id },
      include: {
        staff: true,
      },
    });

    if (!payout) {
      return res.status(404).json({
        success: false,
        message: "Faculty payout not found",
      });
    }

    res.json({
      success: true,
      data: payout,
    });
  } catch (error) {
    console.error("Get Faculty Payout Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch faculty payout",
    });
  }
};

// POST: Create a manual payout
const createFacultyPayout = async (req, res) => {
  try {
    const {
      staffId,
      month,
      year,
      amount,
      status = "PENDING",
      paymentDate,
      paymentMethod,
      transactionReference,
      remarks,
    } = req.body;

    const numericStaffId = Number(staffId);
    const numericMonth = Number(month);
    const numericYear = Number(year);
    const numericAmount = Number(amount);
    const normalizedStatus = String(status).toUpperCase();

    if (
      !Number.isInteger(numericStaffId) ||
      numericStaffId <= 0 ||
      !Number.isInteger(numericMonth) ||
      numericMonth < 1 ||
      numericMonth > 12 ||
      !Number.isInteger(numericYear) ||
      numericYear < 2000 ||
      !Number.isFinite(numericAmount) ||
      numericAmount < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid staff, month, year and amount",
      });
    }

    if (!["PENDING", "PAID"].includes(normalizedStatus)) {
      return res.status(400).json({
        success: false,
        message: "Status must be PENDING or PAID",
      });
    }

    const staff = await prisma.staff.findUnique({
      where: { id: numericStaffId },
    });

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Faculty member not found",
      });
    }

    const payout = await prisma.facultyPayout.create({
      data: {
        staffId: numericStaffId,
        month: numericMonth,
        year: numericYear,
        amount: numericAmount,
        status: normalizedStatus,
        paymentDate: paymentDate ? new Date(paymentDate) : null,
        paymentMethod: paymentMethod || null,
        transactionReference: transactionReference || null,
        remarks: remarks || null,
      },
      include: {
        staff: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Faculty payout created successfully",
      data: payout,
    });
  } catch (error) {
    console.error("Create Faculty Payout Error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A payout already exists for this faculty member and month",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create faculty payout",
    });
  }
};

// PUT: Update payout details
const updateFacultyPayout = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payout ID",
      });
    }

    const existing = await prisma.facultyPayout.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Faculty payout not found",
      });
    }

    const {
      staffId,
      month,
      year,
      amount,
      status,
      paymentDate,
      paymentMethod,
      transactionReference,
      remarks,
    } = req.body;

    const data = {};

    if (staffId !== undefined) data.staffId = Number(staffId);
    if (month !== undefined) data.month = Number(month);
    if (year !== undefined) data.year = Number(year);
    if (amount !== undefined) data.amount = Number(amount);

    if (status !== undefined) {
      const normalizedStatus = String(status).toUpperCase();

      if (!["PENDING", "PAID"].includes(normalizedStatus)) {
        return res.status(400).json({
          success: false,
          message: "Status must be PENDING or PAID",
        });
      }

      data.status = normalizedStatus;
    }

    if (paymentDate !== undefined) {
      data.paymentDate = paymentDate ? new Date(paymentDate) : null;
    }

    if (paymentMethod !== undefined) data.paymentMethod = paymentMethod || null;
    if (transactionReference !== undefined) {
      data.transactionReference = transactionReference || null;
    }
    if (remarks !== undefined) data.remarks = remarks || null;

    const payout = await prisma.facultyPayout.update({
      where: { id },
      data,
      include: {
        staff: true,
      },
    });

    res.json({
      success: true,
      message: "Faculty payout updated successfully",
      data: payout,
    });
  } catch (error) {
    console.error("Update Faculty Payout Error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A payout already exists for this faculty member and month",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update faculty payout",
    });
  }
};

// PATCH: Change payout status
const updateFacultyPayoutStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, paymentDate, paymentMethod, transactionReference } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payout ID",
      });
    }

    const normalizedStatus = String(status || "").toUpperCase();

    if (!["PENDING", "PAID"].includes(normalizedStatus)) {
      return res.status(400).json({
        success: false,
        message: "Status must be PENDING or PAID",
      });
    }

    const existing = await prisma.facultyPayout.findUnique({
      where: { id },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Faculty payout not found",
      });
    }

    const data = {
      status: normalizedStatus,
    };

    if (normalizedStatus === "PAID") {
      data.paymentDate = paymentDate ? new Date(paymentDate) : new Date();

      if (paymentMethod !== undefined) {
        data.paymentMethod = paymentMethod || null;
      }

      if (transactionReference !== undefined) {
        data.transactionReference = transactionReference || null;
      }
    } else {
      data.paymentDate = null;
    }

    const payout = await prisma.facultyPayout.update({
      where: { id },
      data,
      include: {
        staff: true,
      },
    });

    res.json({
      success: true,
      message: "Faculty payout status updated successfully",
      data: payout,
    });
  } catch (error) {
    console.error("Update Faculty Payout Status Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update payout status",
    });
  }
};

module.exports = {
  getFacultyPayouts,
  getFacultyPayoutById,
  createFacultyPayout,
  updateFacultyPayout,
  updateFacultyPayoutStatus,
};
