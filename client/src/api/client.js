const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');

export async function apiRequest(path, options = {}) {
  const url = /^https?:\/\//i.test(path)
    ? path
    : `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;

  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    if (data.fields && typeof data.fields === 'object') {
      err.fields = data.fields;
    }
    throw err;
  }

  return data;
}