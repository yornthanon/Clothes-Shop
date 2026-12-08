const BASE = import.meta.env.VITE_API_URL || '';

let inMemoryToken = '';
let inMemoryUser = null;

export function getToken() {
  return inMemoryToken;
}

export function getStoredUser() {
  return inMemoryUser;
}

export function setAuthSession(authData) {
  if (authData && authData.token) {
    inMemoryToken = authData.token;
    inMemoryUser = {
      userId: authData.userId,
      email: authData.email,
      fullName: authData.fullName,
      role: authData.role,
      authProvider: authData.authProvider || 'local',
    };
  }
}

export function clearAuthSession() {
  inMemoryToken = '';
  inMemoryUser = null;
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = Object.assign(
    { 'Content-Type': 'application/json' },
    options.headers || {}
  );
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE}${path}`, {
    method: options.method || 'GET',
    headers,
    credentials: 'include',
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (res.status === 204) return null;

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!res.ok) {
    const err = new Error((data && (data.message || data.error)) || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return data;
}
