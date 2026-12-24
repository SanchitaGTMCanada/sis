
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Something went wrong");
    }

    return result;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
}

// ==========================================
// DASHBOARD
// ==========================================

export async function getDashboardOverview() {
  return apiRequest("/dashboard/overview");
}

// ==========================================
// PROGRAMS
// ==========================================

export async function getPrograms() {
  return apiRequest("/programs");
}

export async function createProgram(programData) {
  return apiRequest("/programs", {
    method: "POST",
    body: JSON.stringify(programData),
  });
}

export async function updateProgram(id, programData) {
  return apiRequest(`/programs/${id}`, {
    method: "PUT",
    body: JSON.stringify(programData),
  });
}

export async function deleteProgram(id) {
  return apiRequest(`/programs/${id}`, {
    method: "DELETE",
  });
}

// ==========================================
// DEPARTMENTS
// ==========================================

export async function getDepartments() {
  return apiRequest("/departments");
}

// ==========================================
// STUDENTS
// ==========================================

export async function getStudents(params = {}) {
  const query = new URLSearchParams();

  if (params.search) {
    query.set("search", params.search);
  }

  if (params.status && params.status !== "All") {
    query.set("status", params.status.toLowerCase());
  }

  if (params.programId) {
    query.set("programId", params.programId);
  }

  const queryString = query.toString();

  return apiRequest(
    `/students${queryString ? `?${queryString}` : ""}`
  );
}

export async function getStudentById(id) {
  return apiRequest(`/students/${id}`);
}

export async function createStudent(studentData) {
  return apiRequest("/students", {
    method: "POST",
    body: JSON.stringify(studentData),
  });
}

export async function updateStudent(id, studentData) {
  return apiRequest(`/students/${id}`, {
    method: "PUT",
    body: JSON.stringify(studentData),
  });
}

export async function deleteStudent(id) {
  return apiRequest(`/students/${id}`, {
    method: "DELETE",
  });
}

// ==========================================
// TASKS
// ==========================================

export async function getTasks(params = {}) {
  const query = new URLSearchParams();

  if (params.search) query.set("search", params.search);

  if (params.status && params.status !== "All") {
    query.set("status", params.status);
  }

  if (params.priority && params.priority !== "All") {
    query.set("priority", params.priority);
  }

  if (params.assignedToId) {
    query.set("assignedToId", params.assignedToId);
  }

  const queryString = query.toString();

  return apiRequest(`/tasks${queryString ? `?${queryString}` : ""}`);
}

export async function getTaskById(id) {
  return apiRequest(`/tasks/${id}`);
}

export async function createTask(taskData) {
  return apiRequest("/tasks", {
    method: "POST",
    body: JSON.stringify(taskData),
  });
}

export async function updateTask(id, taskData) {
  return apiRequest(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(taskData),
  });
}

export async function deleteTask(id) {
  return apiRequest(`/tasks/${id}`, {
    method: "DELETE",
  });
}

export async function getTaskStaff() {
  return apiRequest("/tasks/staff");
}

// ==========================================
// EVENTS
// ==========================================

export async function getEvents(params = {}) {
  const query = new URLSearchParams();

  if (params.search) query.set("search", params.search);
  if (params.upcoming) query.set("upcoming", "true");

  const queryString = query.toString();

  return apiRequest(`/events${queryString ? `?${queryString}` : ""}`);
}

export async function getEventById(id) {
  return apiRequest(`/events/${id}`);
}

export async function createEvent(eventData) {
  return apiRequest("/events", {
    method: "POST",
    body: JSON.stringify(eventData),
  });
}

export async function updateEvent(id, eventData) {
  return apiRequest(`/events/${id}`, {
    method: "PUT",
    body: JSON.stringify(eventData),
  });
}

export async function deleteEvent(id) {
  return apiRequest(`/events/${id}`, {
    method: "DELETE",
  });
}

// ==========================================
// STAFF MANAGEMENT
// ==========================================

export async function getStaff(params = {}) {
  const query = new URLSearchParams();

  if (params.search) query.set("search", params.search);

  if (params.departmentId) {
    query.set("departmentId", params.departmentId);
  }

  if (params.role) query.set("role", params.role);

  if (params.status && params.status !== "All Status") {
    query.set("status", params.status.toLowerCase());
  }

  const queryString = query.toString();

  return apiRequest(`/staff${queryString ? `?${queryString}` : ""}`);
}

export async function getStaffById(id) {
  return apiRequest(`/staff/${id}`);
}

export async function createStaff(staffData) {
  return apiRequest("/staff", {
    method: "POST",
    body: JSON.stringify(staffData),
  });
}

export async function updateStaff(id, staffData) {
  return apiRequest(`/staff/${id}`, {
    method: "PUT",
    body: JSON.stringify(staffData),
  });
}

export async function toggleStaffStatus(id) {
  return apiRequest(`/staff/${id}/status`, {
    method: "PATCH",
  });
}

export async function deleteStaff(id) {
  return apiRequest(`/staff/${id}`, {
    method: "DELETE",
  });
}

// ==========================================
// FACULTY PAYOUT
// ==========================================

export async function getFacultyPayouts(params = {}) {
  const query = new URLSearchParams();

  if (params.search) query.set("search", params.search);
  if (params.staffId) query.set("staffId", params.staffId);
  if (params.month) query.set("month", params.month);
  if (params.year) query.set("year", params.year);
  if (params.status) query.set("status", params.status);

  const queryString = query.toString();

  return apiRequest(
    `/faculty-payouts${queryString ? `?${queryString}` : ""}`
  );
}

export async function getFacultyPayoutById(id) {
  return apiRequest(`/faculty-payouts/${id}`);
}

export async function createFacultyPayout(data) {
  return apiRequest("/faculty-payouts", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateFacultyPayout(id, data) {
  return apiRequest(`/faculty-payouts/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function updateFacultyPayoutStatus(id, data) {
  return apiRequest(`/faculty-payouts/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

// ==========================================
// GENERAL / SYSTEM SETTINGS
// ==========================================

export async function getSettings() {
  return apiRequest("/settings");
}

export async function getSettingsByCategory(category) {
  return apiRequest(`/settings/${category}`);
}

export async function saveSettings(settings) {
  return apiRequest("/settings", {
    method: "PUT",
    body: JSON.stringify({ settings }),
  });
}

// ==========================================
// PRACTICUM & COMPLETION
// ==========================================

// Practicum requirements
export async function getPracticumRequirements() {
  return apiRequest("/practicum/requirements");
}

export async function createPracticumRequirement(data) {
  return apiRequest("/practicum/requirements", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updatePracticumRequirement(id, data) {
  return apiRequest(`/practicum/requirements/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deletePracticumRequirement(id) {
  return apiRequest(`/practicum/requirements/${id}`, {
    method: "DELETE",
  });
}

// Practicum placements
export async function getPracticumPlacements() {
  return apiRequest("/practicum/placements");
}

export async function getPracticumPlacementById(id) {
  return apiRequest(`/practicum/placements/${id}`);
}

export async function createPracticumPlacement(data) {
  return apiRequest("/practicum/placements", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updatePracticumPlacement(id, data) {
  return apiRequest(`/practicum/placements/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deletePracticumPlacement(id) {
  return apiRequest(`/practicum/placements/${id}`, {
    method: "DELETE",
  });
}

// Practicum hour logs
export async function getPracticumHours(placementId) {
  return apiRequest(`/practicum/placements/${placementId}/hours`);
}

export async function submitPracticumHours(placementId, data) {
  return apiRequest(`/practicum/placements/${placementId}/hours`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function reviewPracticumHours(id, data) {
  return apiRequest(`/practicum/hours/${id}/review`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

// Completion workflow
export async function getPracticumCompletionEligibility(placementId) {
  return apiRequest(
    `/practicum/placements/${placementId}/completion-eligibility`
  );
}

export async function requestPracticumCompletion(placementId, data = {}) {
  return apiRequest(`/practicum/placements/${placementId}/completion-request`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// Completion approval queue
export async function getPracticumCompletionApprovals(filters = {}) {
  const query = new URLSearchParams();

  if (filters.status) query.set("status", filters.status);
  if (filters.studentId) query.set("studentId", filters.studentId);
  if (filters.programId) query.set("programId", filters.programId);

  const queryString = query.toString();

  return apiRequest(
    `/practicum/approvals${queryString ? `?${queryString}` : ""}`
  );
}

// Review a completion approval request
export async function reviewPracticumCompletion(id, data) {
  return apiRequest(`/practicum/approvals/${id}/review`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}
