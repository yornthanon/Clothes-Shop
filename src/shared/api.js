const BASE = import.meta.env.VITE_API_URL || '';

const TOKEN_KEY = 'clothesshop_token';
const USER_KEY = 'clothesshop_user';

export function getToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function getStoredUser() {
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAuthSession(authData) {
  try {
    if (authData && authData.token) {
      window.localStorage.setItem(TOKEN_KEY, authData.token);
      window.localStorage.setItem(
        USER_KEY,
        JSON.stringify({
          userId: authData.userId,
          email: authData.email,
          fullName: authData.fullName,
          role: authData.role,
        })
      );
    }
  } catch {
    // ignore storage quota errors
  }
}

export function clearAuthSession() {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  } catch {
    // ignore
  }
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
