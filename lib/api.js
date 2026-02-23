// lib/api.js
// =======================================
// API Client for IoT Attendance System
// FINAL VERSION
// =======================================

const API_BASE_URL = "/api";

/* ================================
   TOKEN & USER STORAGE
================================ */

// Get auth token from localStorage
function getAuthToken() {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token");
  }
  return null;
}

// Set auth token
export function setAuthToken(token) {
  if (typeof window !== "undefined") {
    localStorage.setItem("token", token);
  }
}

// Remove auth token & user
export function removeAuthToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }
}

// Get user from localStorage
export function getUser() {
  if (typeof window === "undefined") return null;

  const user = localStorage.getItem("user");

  if (!user || user === "undefined" || user === "null") {
    return null;
  }

  try {
    return JSON.parse(user);
  } catch (error) {
    console.error("Invalid user data in localStorage:", user);
    localStorage.removeItem("user");
    return null;
  }
}

// Set user to localStorage
export function setUser(user) {
  if (typeof window !== "undefined") {
    localStorage.setItem("user", JSON.stringify(user));
  }
}

/* ================================
   FETCH WRAPPER (AUTH-AWARE)
================================ */

async function fetchAPI(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include", // 🔥 WAJIB agar cookie terkirim
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  if (response.status === 401) {
    console.warn("401 Unauthorized from:", endpoint);
  }

  return response;
}

/* ================================
   AUTH API
================================ */

export const authAPI = {
  async login(email, password) {
    const response = await fetchAPI("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    return response.json();
  },

  async getProfile() {
    const response = await fetchAPI("/auth/profile");
    return response.json();
  },
};

/* ================================
   DASHBOARD API
================================ */

export const dashboardAPI = {
  async getStats() {
    const response = await fetchAPI("/dashboard/stats");
    return response.json();
  },
};

/* ================================
   SISWA API
================================ */

export const siswaAPI = {
  async getAll(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `/siswa?${queryString}` : "/siswa";
    const response = await fetchAPI(endpoint);
    return response.json();
  },

  async create(data) {
    const response = await fetchAPI("/siswa", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async update(id, data) {
    const response = await fetchAPI(`/siswa/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async delete(id) {
    const response = await fetchAPI(`/siswa/${id}`, {
      method: "DELETE",
    });
    return response.json();
  },
};

/* ================================
   KELAS API
================================ */

export const kelasAPI = {
  async getAll() {
    const res = await fetchAPI("/kelas");
    return res.json();
  },

  async getById(id) {
    const res = await fetchAPI(`/kelas/${id}`);
    return res.json();
  },

  async create(data) {
    const res = await fetchAPI("/kelas", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // ✅ INI YANG HILANG
  async update(id, data) {
    const res = await fetchAPI(`/kelas/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // ✅ INI JUGA
  async delete(id) {
    const res = await fetchAPI(`/kelas/${id}`, {
      method: "DELETE",
    });
    return res.json();
  },
};

/* ================================
   PRESENSI API
================================ */

export const presensiAPI = {
  async getAll(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `/presensi?${queryString}` : "/presensi";

    const response = await fetchAPI(endpoint);
    return response.json();
  },

  async export(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString
      ? `/export/presensi?${queryString}`
      : "/export/presensi";

    const response = await fetchAPI(endpoint);
    return response.blob();
  },

  // ✅ TAMBAHAN WAJIB (INI YANG HILANG)
  async createManual(data) {
    const response = await fetchAPI("/presensi/manual", {
      method: "POST",
      body: JSON.stringify(data),
    });

    return response.json();
  },

  async createBulk(data) {
    const response = await fetchAPI("/presensi/manual/bulk", {
      method: "POST",
      body: JSON.stringify(data),
    });

    return response.json();
  },
};

/* ================================
   PERANGKAT API
================================ */

export const perangkatAPI = {
  async getAll() {
    const response = await fetchAPI("/perangkat");
    return response.json();
  },

  async create(data) {
    const response = await fetchAPI("/perangkat", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async update(id, data) {
    const response = await fetchAPI(`/perangkat/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async delete(id) {
    const response = await fetchAPI(`/perangkat/${id}`, {
      method: "DELETE",
    });
    return response.json();
  },
};

/* ================================
   PENGGUNA API
================================ */

export const penggunaAPI = {
  async getAll(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = queryString ? `/pengguna?${queryString}` : "/pengguna";
    const response = await fetchAPI(endpoint);
    return response.json();
  },

  async create(data) {
    const response = await fetchAPI("/pengguna", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async update(id, data) {
    const response = await fetchAPI(`/pengguna/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async delete(id) {
    const response = await fetchAPI(`/pengguna/${id}`, {
      method: "DELETE",
    });
    return response.json();
  },
};

/* ================================
   TAHUN AJARAN API
================================ */
export const tahunAjaranAPI = {
  async getAll() {
    const response = await fetchAPI("/tahun-ajaran");
    return response.json();
  },

  async create(data) {
    const response = await fetchAPI("/tahun-ajaran", {
      method: "POST",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async update(id, data) {
    const response = await fetchAPI(`/tahun-ajaran/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
    return response.json();
  },

  async delete(id) {
    const response = await fetchAPI(`/tahun-ajaran/${id}`, {
      method: "DELETE",
    });
    return response.json();
  },

  // Hari Libur API nested in Tahun Ajaran API
  hariLibur: {
    async getAll(idTahunAjaran) {
      const response = await fetchAPI(`/tahun-ajaran/${idTahunAjaran}/hari-libur`);
      return response.json();
    },

    async create(idTahunAjaran, data) {
      const response = await fetchAPI(`/tahun-ajaran/${idTahunAjaran}/hari-libur`, {
        method: "POST",
        body: JSON.stringify(data),
      });
      return response.json();
    },

    async delete(id) {
      const response = await fetchAPI(`/hari-libur/${id}`, {
        method: "DELETE",
      });
      return response.json();
    }
  }
};

/* ================================
   LOG AKTIVITAS API
================================ */

export const logAPI = {
  async getAll() {
    const response = await fetchAPI("/log-aktivitas");
    return response.json();
  },
};
