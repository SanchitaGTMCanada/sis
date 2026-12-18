const prisma = require("../config/prisma");

// Get complete dashboard overview
const getDashboardOverview = async (req, res, next) => {
  try {
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      totalStudents,
      activeStudents,
      totalPrograms,
      totalDepartments,
      departments,
      recentStudents,
      activeAcademicTerm,
      admissions,
      pendingTasks,
      upcomingEvents,
      studentFees,
      recentCreditedPayments,
    ] = await Promise.all([
      prisma.student.count(),

      prisma.student.count({
        where: { isActive: true },
      }),

      prisma.program.count(),

      prisma.department.count(),

      prisma.department.findMany({
        select: {
          id: true,
          name: true,
          code: true,
          programs: {
            select: {
              _count: {
                select: { students: true },
              },
            },
          },
        },
        orderBy: { name: "asc" },
      }),

      prisma.student.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          studentNumber: true,
          firstName: true,
          lastName: true,
          email: true,
          admissionDate: true,
          createdAt: true,
          program: {
            select: {
              name: true,
              department: {
                select: { name: true },
              },
            },
          },
        },
      }),

      prisma.academicTerm.findFirst({
        where: { isActive: true },
        orderBy: { startDate: "desc" },
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true,
        },
      }),

      prisma.admission.groupBy({
        by: ["status"],
        _count: { id: true },
      }),

      prisma.task.findMany({
        where: {
          status: {
            not: "COMPLETED",
          },
        },
        take: 5,
        orderBy: [
          { dueDate: "asc" },
          { createdAt: "desc" },
        ],
        select: {
          id: true,
          title: true,
          description: true,
          status: true,
          priority: true,
          dueDate: true,
          assignedTo: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),

      prisma.event.findMany({
        where: {
          startDate: {
            gte: now,
          },
        },
        take: 5,
        orderBy: {
          startDate: "asc",
        },
        select: {
          id: true,
          title: true,
          description: true,
          startDate: true,
          endDate: true,
          location: true,
        },
      }),

      // Load fee records with credited payments to calculate each fee's
      // remaining balance without allowing an overpayment on one fee to
      // cancel another student's outstanding balance.
      prisma.studentFee.findMany({
        select: {
          id: true,
          title: true,
          amount: true,
          dueDate: true,
          student: {
            select: {
              id: true,
              studentNumber: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          payments: {
            where: { status: "CREDITED" },
            select: {
              amount: true,
              paymentDate: true,
            },
          },
        },
      }),

      // Used for the six-month credited-payment trend.
      prisma.feePayment.findMany({
        where: {
          status: "CREDITED",
          paymentDate: { gte: sixMonthsAgo },
        },
        select: {
          amount: true,
          paymentDate: true,
        },
        orderBy: { paymentDate: "asc" },
      }),
    ]);

    const departmentDistribution = departments.map((department) => {
      const studentCount = department.programs.reduce(
        (total, program) => total + program._count.students,
        0
      );

      return {
        id: department.id,
        name: department.name,
        code: department.code,
        studentCount,
        percentage:
          totalStudents > 0
            ? Number(((studentCount / totalStudents) * 100).toFixed(1))
            : 0,
      };
    });

    const admissionSummary = {
      PENDING: 0,
      UNDER_REVIEW: 0,
      APPROVED: 0,
      REJECTED: 0,
      WAITLISTED: 0,
    };

    admissions.forEach((item) => {
      admissionSummary[item.status] = item._count.id;
    });

    const studentBalanceMap = new Map();
    let totalFees = 0;
    let totalCredited = 0;
    let totalPending = 0;

    studentFees.forEach((fee) => {
      const feeAmount = Number(fee.amount || 0);
      const creditedForFee = fee.payments.reduce(
        (sum, payment) => sum + Number(payment.amount || 0),
        0
      );
      const pendingForFee = Math.max(feeAmount - creditedForFee, 0);

      totalFees += feeAmount;
      totalCredited += creditedForFee;
      totalPending += pendingForFee;

      const studentId = fee.student.id;
      const existing = studentBalanceMap.get(studentId) || {
        studentId,
        studentNumber: fee.student.studentNumber,
        studentName: `${fee.student.firstName} ${fee.student.lastName}`,
        email: fee.student.email,
        totalFees: 0,
        creditedAmount: 0,
        pendingAmount: 0,
      };

      existing.totalFees += feeAmount;
      existing.creditedAmount += creditedForFee;
      existing.pendingAmount += pendingForFee;
      studentBalanceMap.set(studentId, existing);
    });

    const outstandingStudents = Array.from(studentBalanceMap.values())
      .filter((student) => student.pendingAmount > 0)
      .sort((a, b) => b.pendingAmount - a.pendingAmount)
      .slice(0, 5)
      .map((student) => ({
        ...student,
        totalFees: Number(student.totalFees.toFixed(2)),
        creditedAmount: Number(student.creditedAmount.toFixed(2)),
        pendingAmount: Number(student.pendingAmount.toFixed(2)),
      }));

    const monthlyCollectionMap = new Map();
    for (let offset = 5; offset >= 0; offset -= 1) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const key = `${monthDate.getFullYear()}-${String(
        monthDate.getMonth() + 1
      ).padStart(2, "0")}`;

      monthlyCollectionMap.set(key, {
        month: monthDate.toLocaleString("en-CA", { month: "short" }),
        credited: 0,
      });
    }

    recentCreditedPayments.forEach((payment) => {
      const date = new Date(payment.paymentDate);
      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;
      const month = monthlyCollectionMap.get(key);

      if (month) {
        month.credited += Number(payment.amount || 0);
      }
    });

    const creditedPercentage =
      totalFees > 0 ? Number(((totalCredited / totalFees) * 100).toFixed(1)) : 0;

    res.status(200).json({
      success: true,
      data: {
        statistics: {
          totalStudents,
          activeStudents,
          inactiveStudents: totalStudents - activeStudents,
          totalPrograms,
          totalDepartments,
        },
        departmentDistribution,
        recentStudents,
        activeAcademicTerm,
        admissions: admissionSummary,
        pendingTasks,
        upcomingEvents,
        feesOverview: {
          totalFees: Number(totalFees.toFixed(2)),
          creditedAmount: Number(totalCredited.toFixed(2)),
          pendingAmount: Number(totalPending.toFixed(2)),
          creditedPercentage,
          pendingPercentage:
            totalFees > 0
              ? Number(((totalPending / totalFees) * 100).toFixed(1))
              : 0,
          outstandingStudents,
          monthlyCollections: Array.from(monthlyCollectionMap.values()).map(
            (month) => ({
              ...month,
              credited: Number(month.credited.toFixed(2)),
            })
          ),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardOverview };
