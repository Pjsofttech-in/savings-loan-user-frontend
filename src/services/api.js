const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

export async function apiRequest(path, { method = "GET", body } = {}) {
  const headers = {};
  const token = sessionStorage.getItem("savings-member-token");
  if (token) headers.Authorization = `Bearer ${token}`;
  const options = { method, headers };
  if (body instanceof FormData) {
    options.body = body;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, options);
  } catch (error) {
    throw new Error("Could not connect to the savings API. Check the API URL and that the backend is running.", { cause: error });
  }

  const contentType = response.headers.get("content-type") || "";
  let result = null;
  if (contentType.includes("application/json")) {
    result = await response.json();
  } else if (response.status !== 204) {
    const text = await response.text();
    result = text ? { message: text } : null;
  }

  if (!response.ok) {
    const error = new Error(result?.message || result?.detail || `The savings API returned HTTP ${response.status}.`);
    error.status = response.status;
    error.retryAfterSeconds = Number(response.headers.get("Retry-After") || result?.retryAfterSeconds || 0);
    throw error;
  }
  return result;
}

export async function registerMember(details) {
  const formData = new FormData();
  Object.entries(details).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      formData.append(key, value);
    }
  });
  formData.set("paymentStatus", "Pending");
  formData.set("membershipYear", String(new Date().getFullYear()));

  const result = await apiRequest("/api/payments/complete", { method: "POST", body: formData });
  if (!result?.success || result.memberId === undefined || result.memberId === null) {
    throw new Error(result?.message || "The API did not confirm the member registration.");
  }
  return result;
}

export async function submitShareApplication(application) {
  const result = await apiRequest("/api/share-allocations", { method: "POST", body: application });
  if (!result || result.id === undefined || result.id === null) {
    throw new Error("The API did not confirm the share application.");
  }
  return result;
}

export async function submitLoanApplication(application) {
  const result = await apiRequest("/api/loans", { method: "POST", body: application });
  if (!result || result.id === undefined || result.id === null) {
    throw new Error("The API did not confirm the loan application.");
  }
  return result;
}
