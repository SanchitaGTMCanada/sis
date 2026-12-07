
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
