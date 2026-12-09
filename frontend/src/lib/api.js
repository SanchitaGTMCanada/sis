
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

// Dashboard
export async function getDashboardOverview() {
  return apiRequest("/dashboard/overview");
}

// Programs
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

// Departments
export async function getDepartments() {
  return apiRequest("/departments");
}

// Students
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

// Tasks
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


// Events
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

