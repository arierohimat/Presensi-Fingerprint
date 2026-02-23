const API_BASE_URL = "/api";

export const enrollmentAPI = {
  async startEnrollment(siswa_id) {
    const response = await fetch(`${API_BASE_URL}/fingerprint/start`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ siswa_id }),
    });

    return response.json();
  },

  async cancelEnrollment(enrollment_code) {
    const response = await fetch(`${API_BASE_URL}/fingerprint/cancel`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ enrollment_code }),
    });

    return response.json();
  },

  async getPendingEnrollments() {
    const response = await fetch(`${API_BASE_URL}/fingerprint/pending`, {
      credentials: "include",
    });

    return response.json();
  },
};
