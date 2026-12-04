
const prisma = require("../config/prisma");

// Get complete dashboard overview
const getDashboardOverview = async (req, res, next) => {
  try {
    const now = new Date();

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
            ? Number(
                ((studentCount / totalStudents) * 100).toFixed(1)
              )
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
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardOverview };
