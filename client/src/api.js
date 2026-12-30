import { auth } from "./firebase";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export async function apiRequest(path, options = {}) {
  const token = await auth.currentUser?.getIdToken();
  const response = await fetch(`${API_URL}/${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `API request failed (${response.status}).`);
  }

  return response.status === 204 ? null : response.json();
}

export async function apiUpload(path, file, field = "file") {
  const token = await auth.currentUser?.getIdToken();
  const form = new FormData();
  form.append(field, file);
  const response = await fetch(`${API_URL}/${path}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Upload failed (${response.status}).`);
  }
  return response.json();
}
