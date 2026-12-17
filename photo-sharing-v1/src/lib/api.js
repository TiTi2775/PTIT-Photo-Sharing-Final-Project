const API_BASE = (process.env.REACT_APP_API_URL || "http://localhost:8081").replace(/\/$/, "");

export function getApiBase() {
  return API_BASE;
}

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("photoSharingToken");
  const headers = { ...(options.headers || {}) };
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

  if (token && !headers.Authorization) headers.Authorization = `Bearer ${token}`;
  if (options.body && !isFormData && !headers["Content-Type"]) headers["Content-Type"] = "application/json";

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body: options.body && !isFormData && typeof options.body !== "string"
      ? JSON.stringify(options.body)
      : options.body,
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = data && typeof data === "object" ? data.error || data.message : data;
    throw new Error(message || `Request failed with status ${response.status}.`);
  }
  return data;
}
