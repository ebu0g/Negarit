// src/lib/api.ts
// Real API adapter connecting React frontend to Express backend

export type User = {
  id: number
  full_name: string
  phone_number?: string
  email?: string
  role: string
  token?: string
}

const BASE_URL = "http://localhost:5002/api"; // change if backend uses different port
// ---------------- REGISTER ----------------
export async function registerUser(data: {
  name: string
  phone: string
  email: string
  password: string
  language?: string
  location?: string
}) {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: data.name,
      phone_number: data.phone,
      email: data.email,
      password: data.password,
      language: data.language || "en",
      location: { city: data.location || "Unknown" },
    }),
  });

  const result = await res.json();
  if (!res.ok) throw new Error(result.message || "Registration failed");
  return result;
}

// ---------------- VERIFY OTP ----------------
export async function verifyOtp(phone: string, code: string) {
  const res = await fetch(`${BASE_URL}/auth/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone_number: phone, code }),
  });

  const result = await res.json();
  if (!res.ok) throw new Error(result.message || "Verification failed");
  return result;
}

export async function resendOtp(phone: string) {
  const res = await fetch(`${BASE_URL}/auth//resend-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone_number: phone })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to resend OTP");
  return data;
}

// ---------------- LOGIN ----------------
export async function loginUser(phone: string, password: string) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone_number: phone, password }),
  });

  const result = await res.json();
  if (!res.ok) throw new Error(result.message || "Login failed");
  return result;
}

// ---------------- LOGOUT ----------------
export async function logoutUser(token: string) {
  const res = await fetch(`${BASE_URL}/auth/logout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await res.json();
  if (!res.ok) throw new Error(result.message || "Logout failed");
  return result;
}

// ---------------- FORGOT PASSWORD ----------------
export async function forgotPassword(identifier: string) {
  const body: any = {};
  if (identifier.includes('@')) body.email = identifier;
  else body.phone_number = identifier;

  const res = await fetch(`${BASE_URL}/auth/forgotPassword`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to send reset code');
  return data;
}

// ---------------- RESET PASSWORD ----------------
export async function resetPassword(identifier: string, otp: string, newPassword: string) {
  const body: any = { otp, new_password: newPassword };
  if (identifier.includes('@')) body.email = identifier;
  else body.phone_number = identifier;

  const res = await fetch(`${BASE_URL}/auth/resetPassword`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to reset password');
  return data;
}

//---------------- CITIZEN DASHBOARD -------------
export async function fetchDashboard(token: string) {
  const res = await fetch(`${BASE_URL}/users/dashboard`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  });

const data = await res.json();
if (!res.ok) throw new Error(data.message || 'Failed to fetch dashboard');
return data.dashboard; // returns the nested dashboard object
}

export async function fetchAlerts(token: string) {
  const res = await fetch(`${BASE_URL}/users/alert`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });

  const text = await res.text(); // <-- get raw text
  console.log('Raw response:', text);

  try {
    const data = JSON.parse(text); // try parsing
    if (!res.ok) throw new Error(data.message || 'Failed to fetch alerts');
    return data;
  } catch {
    throw new Error('Server returned non-JSON response: ' + text);
  }
}

export async function submitCitizenReport(token: string, reportData: any) {
  if (!token) throw new Error('Missing authentication token');

  console.log("Preparing to send report to backend:", { token, reportData, BASE_URL });

  try {
    const res = await fetch(`${BASE_URL}/reports`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // must be "Bearer <JWT>"
      },
      body: JSON.stringify(reportData),
    });

    console.log("Response received. Status:", res.status);

    if (!res.ok) {
      const text = await res.text();
      console.error("Server returned error:", text);
      throw new Error(`Server error: ${res.status} - ${text}`);
    }

    const data = await res.json();
    console.log("Backend response data:", data);
    return data;

  } catch (err: any) {
    console.error("Network or fetch error:", err);
    throw new Error(`Failed to submit report: ${err.message}`);
  }
}

export async function fetchLearningContent(token: string, language?: string) {
  const params = language ? `?language=${encodeURIComponent(language)}` : '';
  
  const res = await fetch(`${BASE_URL}/learning/guides/citizen${params}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const text = await res.text();
    console.error('Failed to fetch learning content:', text);
    throw new Error('Failed to fetch learning content');
  }

  const data = await res.json();
  return data.contents; // ✅ returns an array
}

//---------------- TECHNICAL DASHBOARD -------------
export async function fetchTechAdminDashboard(token: string) {
  const res = await fetch(`${BASE_URL}/technical_admin/dashboard`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("Failed to fetch tech admin dashboard:", text);
    throw new Error("Failed to fetch tech admin dashboard");
  }

  const data = await res.json();
  return data.data; // contains counts + highPriorityReports
}

// ✅ Fetch assigned reports for the logged-in technical admin
export async function fetchAssignedReports(token: string) {
  const res = await fetch(`${BASE_URL}/technical_admin/reports`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("Failed to fetch assigned reports:", text);
    throw new Error("Failed to fetch assigned reports");
  }

  const data = await res.json();
  return data.reports || []; // your backend returns { success, reports: [...] }
}

// ✅ Raw API call to update report status
export async function patchReportStatus(reportId: number, token: string, payload: any) {
  const res = await fetch(`${BASE_URL}/technical_admin/reports/${reportId}/status`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("Failed to update report status:", text);
    throw new Error("Failed to update report status");
  }

  const data = await res.json();
  return data.report;
}

// ✅ Start investigation (change status from "Pending" → "InProgress")
export async function startInvestigation(reportId: number, token: string) {
  const res = await fetch(`${BASE_URL}/reports/${reportId}/start-investigation`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const text = await res.text();

  if (!res.ok) {
    console.error("Start investigation failed:", text);
    throw new Error("Failed to start investigation");
  }

  return JSON.parse(text);
}

// ✅ Fetch technical admin settings
export async function fetchTechnicalAdminSettings(token: string) {
  const res = await fetch(`${BASE_URL}/technical_admin/settings`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("Failed to fetch technical admin settings:", text);
    throw new Error("Failed to fetch settings");
  }

  const data = await res.json();
  return data.user; // your backend returns { success, user }
}

// ✅ Update technical admin settings
export async function updateTechnicalAdminSettings(token: string, settings: any) {
  const res = await fetch(`${BASE_URL}/technical_admin/settings`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(settings),
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("Failed to update technical admin settings:", text);
    throw new Error("Failed to update settings");
  }

  const data = await res.json();
  return data.user; // backend returns { success, user }
}

// ---------------- MAIN ADMIN DASHBOARD ----------------
export async function fetchMainAdminDashboard(token: string) {
  const res = await fetch(`${BASE_URL}/main_admin/dashboard`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("Failed to fetch main admin dashboard:", text);
    throw new Error("Failed to fetch main admin dashboard");
  }

  const data = await res.json();

  if (!data.success) {
    throw new Error(data.message || 'Failed to load dashboard');
  }

  return data; // <-- return the full object with overview & recentReports
}

// ---------------- USER MANAGEMENT ----------------
export async function fetchAllUsers(token: string, filters?: { role?: string; status?: string; search?: string }) {
  const query = new URLSearchParams(filters || {}).toString();
  const res = await fetch(`${BASE_URL}/main_admin/users?${query}`, {
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) throw new Error('Failed to load users');
  const data = await res.json();
  if (!data.success) throw new Error(data.message || 'Failed to load users');
  return data.users;
}

export async function promoteToTechAdmin(token: string, userId: number) {
  const res = await fetch(`${BASE_URL}/main_admin/users/${userId}/promote`, {
    method: "PATCH",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.message || 'Failed to promote user');
  return data.user;
}

export async function toggleUserStatus(token: string, userId: number) {
  const res = await fetch(`${BASE_URL}/main_admin/users/${userId}/toggle-status`, {
    method: "PATCH",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.message || 'Failed to update user status');
  return data.user;
}

export async function fetchUserHistory(token: string, userId: number) {
  const res = await fetch(`${BASE_URL}/main_admin/users/${userId}/history`, {
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.message || 'Failed to fetch user history');
  return data.logs;
}

export async function fetchAllReports(token: string) {
  const res = await fetch(`${BASE_URL}/main_admin/reports`, {
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) throw new Error('Failed to load reports');
  const data = await res.json();
  if (!data.success) throw new Error(data.message || 'Failed to load reports');
  
  // Normalize for frontend
  return data.reports.map((r: any) => ({
    ...r,
    reporter: r.reporter?.full_name || 'Unknown',
    verifiedBy: r.verifier?.full_name || null,
    time: r.created_at ? new Date(r.created_at).toLocaleString() : 'N/A',
    status: r.status || 'pending',
    severity: r.urgency ? r.urgency.toUpperCase() : 'LOW',
  }));
}

export async function sendManualAlert(
  token: string,
  payload: {
    type: string;
    targetAreas: string;
    severity: string;
    message: string;
    deliveryMethods: { sms: boolean; voice: boolean; app: boolean };
  }
) {
  const res = await fetch(`${BASE_URL}/main_admin/alerts/send`, {
    method: 'POST',
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.message || 'Failed to send alert');
  return data;
}

// -------- LEARNING MANAGEMENT --------
export async function getLearningContent(token: string) {
  const res = await fetch(`${BASE_URL}/main_admin/learning`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to fetch learning content');
  return res.json();
}

export async function uploadLearningContent(token: string, formData: FormData) {
  const res = await fetch(`${BASE_URL}/main_admin/learning`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) throw new Error('Failed to upload content');
  return res.json();
}

export async function updateLearningContent(token: string, id: string, formData: FormData) {
  const res = await fetch(`${BASE_URL}/main_admin/learning/${id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) throw new Error('Failed to update content');
  return res.json();
}

export async function deleteLearningContent(token: string, id: string) {
  const res = await fetch(`${BASE_URL}/main_admin/learning/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to delete content');
  return res.json();
} 

// ------------------- FETCH MAIN ADMIN SETTINGS -------------------
export async function fetchMainAdminSettings(token: string) {
  const res = await fetch(`${BASE_URL}/settings`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("Failed to fetch main admin settings:", text);
    throw new Error("Failed to fetch settings");
  }

  const data = await res.json();
  return data.user; // backend returns { success, user }
}

// ------------------- UPDATE MAIN ADMIN SETTINGS -------------------
export async function updateMainAdminSettings(
  token: string,
  settings: {
    platform_name?: string;
    emergency_contact_number?: string;
    default_language?: string;
    system_notifications?: {
      dailySummary?: boolean;
      highPriorityAlerts?: boolean;
      weeklyAnalytics?: boolean;
    };
    auto_alert_thresholds?: {
      high?: number;
      medium?: number;
    };
  }
) {
  const res = await fetch(`${BASE_URL}/main_admin/settings`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(settings),
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("Failed to update main admin settings:", text);
    throw new Error("Failed to update settings");
  }

  const data = await res.json();
  return data.user; // returns updated user
}
