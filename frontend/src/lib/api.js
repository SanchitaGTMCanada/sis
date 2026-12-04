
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
