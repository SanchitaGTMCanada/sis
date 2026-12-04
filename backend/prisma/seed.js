
const prisma = require("../src/config/prisma");

const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

async function main() {
  console.log("Starting SIS sample data seeding...");

  // 1. DEPARTMENTS
  const departmentData = [
    {
      name: "Computer Science",
      code: "CSE",
      description: "Department of Computer Science and Engineering",
    },
    {
      name: "Business Administration",
      code: "MBA",
      description: "Department of Business and Management Studies",
    },
    {
      name: "Electrical Engineering",
      code: "EEE",
      description: "Department of Electrical and Electronics Engineering",
    },
  ];

  const departments = {};

  for (const item of departmentData) {
    departments[item.code] = await prisma.department.upsert({
      where: { code: item.code },
      update: {
        name: item.name,
        description: item.description,
      },
      create: item,
    });
  }

  console.log("Departments created/updated.");

  // 2. PROGRAMS
  const programData = [
    {
      name: "Bachelor of Computer Applications",
      code: "BCA",
      durationYears: 3,
      departmentCode: "CSE",
    },
    {
      name: "Bachelor of Technology - Computer Science",
      code: "BTECH-CSE",
      durationYears: 4,
      departmentCode: "CSE",
    },
    {
      name: "Master of Computer Applications",
      code: "MCA",
      durationYears: 2,
      departmentCode: "CSE",
    },
    {
      name: "Master of Business Administration",
      code: "MBA-GEN",
      durationYears: 2,
      departmentCode: "MBA",
    },
    {
      name: "Bachelor of Technology - Electrical",
      code: "BTECH-EEE",
      durationYears: 4,
      departmentCode: "EEE",
    },
  ];

  const programs = {};

  for (const item of programData) {
    const { departmentCode, ...program } = item;

    programs[program.code] = await prisma.program.upsert({
      where: { code: program.code },
      update: {
        name: program.name,
        durationYears: program.durationYears,
        departmentId: departments[departmentCode].id,
      },
      create: {
        ...program,
        departmentId: departments[departmentCode].id,
      },
    });
  }

  console.log("Programs created/updated.");

  // 3. STUDENTS
  const studentData = [
    {
      studentNumber: "SIS2026001",
      firstName: "Aarav",
      lastName: "Sharma",
      email: "aarav.sharma@example.com",
      phone: "9876543210",
      gender: "Male",
      programCode: "BCA",
      isActive: true,
    },
    {
      studentNumber: "SIS2026002",
      firstName: "Ananya",
      lastName: "Das",
      email: "ananya.das@example.com",
      phone: "9876543211",
      gender: "Female",
      programCode: "BTECH-CSE",
      isActive: true,
    },
    {
      studentNumber: "SIS2026003",
      firstName: "Rahul",
      lastName: "Roy",
      email: "rahul.roy@example.com",
      phone: "9876543212",
      gender: "Male",
      programCode: "MCA",
      isActive: true,
    },
    {
      studentNumber: "SIS2026004",
      firstName: "Priya",
      lastName: "Sen",
      email: "priya.sen@example.com",
      phone: "9876543213",
      gender: "Female",
      programCode: "MBA-GEN",
      isActive: true,
    },
    {
      studentNumber: "SIS2026005",
      firstName: "Arjun",
      lastName: "Dutta",
      email: "arjun.dutta@example.com",
      phone: "9876543214",
      gender: "Male",
      programCode: "BTECH-EEE",
      isActive: false,
    },
    {
      studentNumber: "SIS2026006",
      firstName: "Ishita",
      lastName: "Ghosh",
      email: "ishita.ghosh@example.com",
      phone: "9876543215",
      gender: "Female",
      programCode: "BCA",
      isActive: true,
    },
    {
      studentNumber: "SIS2026007",
      firstName: "Rohan",
      lastName: "Mukherjee",
      email: "rohan.m@example.com",
      phone: "9876543216",
      gender: "Male",
      programCode: "BTECH-CSE",
      isActive: false,
    },
    {
      studentNumber: "SIS2026008",
      firstName: "Sneha",
      lastName: "Chatterjee",
      email: "sneha.c@example.com",
      phone: "9876543217",
      gender: "Female",
      programCode: "MBA-GEN",
      isActive: true,
    },
  ];

  for (const item of studentData) {
    const { programCode, ...student } = item;

    await prisma.student.upsert({
      where: { studentNumber: student.studentNumber },
      update: {
        ...student,
        programId: programs[programCode].id,
      },
      create: {
        ...student,
        programId: programs[programCode].id,
      },
    });
  }

  console.log("Students created/updated.");

  // 4. ACADEMIC TERM
  const termName = "Academic Year 2026-2027";

  const existingTerm = await prisma.academicTerm.findFirst({
    where: { name: termName },
  });

  const termData = {
    name: termName,
    startDate: new Date("2026-07-01T00:00:00"),
    endDate: new Date("2027-06-30T23:59:59"),
    isActive: true,
  };

  if (existingTerm) {
    await prisma.academicTerm.update({
      where: { id: existingTerm.id },
      data: termData,
    });
  } else {
    await prisma.academicTerm.create({
      data: termData,
    });
  }

  console.log("Academic term created/updated.");

  // 5. ADMISSIONS
  const admissionData = [
    {
      applicationNumber: "APP2026001",
      applicantName: "Ritika Banerjee",
      email: "ritika.b@example.com",
      phone: "9000000001",
      status: "PENDING",
      programId: programs.BCA.id,
    },
    {
      applicationNumber: "APP2026002",
      applicantName: "Sourav Mitra",
      email: "sourav.m@example.com",
      phone: "9000000002",
      status: "PENDING",
      programId: programs["BTECH-CSE"].id,
    },
    {
      applicationNumber: "APP2026003",
      applicantName: "Megha Paul",
      email: "megha.p@example.com",
      phone: "9000000003",
      status: "UNDER_REVIEW",
      programId: programs.MCA.id,
    },
    {
      applicationNumber: "APP2026004",
      applicantName: "Kunal Bose",
      email: "kunal.b@example.com",
      phone: "9000000004",
      status: "APPROVED",
      programId: programs["MBA-GEN"].id,
    },
    {
      applicationNumber: "APP2026005",
      applicantName: "Tanya Saha",
      email: "tanya.s@example.com",
      phone: "9000000005",
      status: "APPROVED",
      programId: programs["BTECH-EEE"].id,
    },
    {
      applicationNumber: "APP2026006",
      applicantName: "Dev Mallick",
      email: "dev.m@example.com",
      phone: "9000000006",
      status: "REJECTED",
      programId: programs.BCA.id,
    },
    {
      applicationNumber: "APP2026007",
      applicantName: "Nisha Roy",
      email: "nisha.r@example.com",
      phone: "9000000007",
      status: "WAITLISTED",
      programId: programs.MCA.id,
    },
  ];

  for (const item of admissionData) {
    await prisma.admission.upsert({
      where: { applicationNumber: item.applicationNumber },
      update: item,
      create: item,
    });
  }

  console.log("Admissions created/updated.");

  // 6. TASKS
  const taskData = [
    {
      title: "Review pending admission applications",
      description: "Check submitted documents and verify applicant details.",
      status: "TODO",
      priority: "HIGH",
      dueDate: daysFromNow(2),
    },
    {
      title: "Update student enrollment records",
      description: "Verify student enrollment information for the current term.",
      status: "IN_PROGRESS",
      priority: "MEDIUM",
      dueDate: daysFromNow(4),
    },
    {
      title: "Prepare semester examination schedule",
      description: "Coordinate with departments to finalize examination dates.",
      status: "TODO",
      priority: "URGENT",
      dueDate: daysFromNow(1),
    },
    {
      title: "Verify department course information",
      description: "Review program and course information for accuracy.",
      status: "TODO",
      priority: "LOW",
      dueDate: daysFromNow(8),
    },
    {
      title: "Publish academic calendar",
      description: "Finalize and publish the academic calendar.",
      status: "IN_PROGRESS",
      priority: "HIGH",
      dueDate: daysFromNow(5),
    },
  ];

  for (const item of taskData) {
    const existingTask = await prisma.task.findFirst({
      where: { title: item.title },
    });

    if (existingTask) {
      await prisma.task.update({
        where: { id: existingTask.id },
        data: item,
      });
    } else {
      await prisma.task.create({
        data: item,
      });
    }
  }

  console.log("Tasks created/updated.");

  // 7. UPCOMING EVENTS
  const eventData = [
    {
      title: "New Student Orientation",
      description: "Welcome and orientation session for newly admitted students.",
      startDate: daysFromNow(3),
      endDate: daysFromNow(3),
      location: "Main Auditorium",
    },
    {
      title: "Faculty Meeting",
      description: "Monthly meeting with department heads and faculty members.",
      startDate: daysFromNow(5),
      endDate: daysFromNow(5),
      location: "Conference Room",
    },
    {
      title: "Campus Placement Drive",
      description: "Recruitment drive for final-year students.",
      startDate: daysFromNow(9),
      endDate: daysFromNow(9),
      location: "Placement Hall",
    },
    {
      title: "Semester Registration Deadline",
      description: "Last date for students to complete semester registration.",
      startDate: daysFromNow(12),
      endDate: daysFromNow(12),
      location: "Administration Office",
    },
  ];

  for (const item of eventData) {
    const existingEvent = await prisma.event.findFirst({
      where: { title: item.title },
    });

    if (existingEvent) {
      await prisma.event.update({
        where: { id: existingEvent.id },
        data: item,
      });
    } else {
      await prisma.event.create({
        data: item,
      });
    }
  }

  console.log("Events created/updated.");

  console.log("\nSIS sample data seeding completed successfully!");
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
