// Thin fetch wrapper: JSON in/out, cookies included, normalised errors.
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '') + '/api';

export class ApiError extends Error {
  constructor(message, { status, code, details } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details || [];
  }
  /** Map of field -> message from server validation details. */
  get fieldErrors() {
    return Object.fromEntries(this.details.filter((d) => d.field).map((d) => [d.field.split('.')[0], d.message]));
  }
}

let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export async function request(path, { method = 'GET', body, query, signal, headers: extra } = {}) {
  const qs = query
    ? '?' + new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString()
    : '';
  let res;
  try {
    res = await fetch(`${BASE}${path}${qs === '?' ? '' : qs}`, {
      method,
      credentials: 'include',
      // A File/Blob body (media uploads) is sent as-is with its own type; anything else as JSON.
      headers: body instanceof Blob
        ? { 'Content-Type': body.type, Accept: 'application/json', ...extra }
        : body ? { 'Content-Type': 'application/json', Accept: 'application/json', ...extra } : { Accept: 'application/json', ...extra },
      body: body instanceof Blob ? body : body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('We could not reach the server. Please check your internet connection and try again.', { status: 0, code: 'NETWORK' });
  }

  let payload = null;
  const type = res.headers.get('content-type') || '';
  if (type.includes('application/json')) payload = await res.json().catch(() => null);

  if (!res.ok || payload?.success === false) {
    const e = payload?.error || {};
    if (res.status === 401 && onUnauthorized && !path.startsWith('/auth/login')) onUnauthorized();
    // Non-JSON 5xx responses come from infrastructure (proxy / gateway), not from our API.
    const fallback = !payload && res.status >= 500
      ? 'The server is temporarily unavailable. Please try again in a moment.'
      : `Request failed (${res.status}).`;
    throw new ApiError(e.message || fallback, { status: res.status, code: e.code, details: e.details });
  }
  return payload ?? {};
}

export const api = {
  get: (path, opts) => request(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => request(path, { ...opts, method: 'POST', body }),
  patch: (path, body, opts) => request(path, { ...opts, method: 'PATCH', body }),
  put: (path, body, opts) => request(path, { ...opts, method: 'PUT', body }),
  del: (path, opts) => request(path, { ...opts, method: 'DELETE' }),
  /** Uploads one image file (raw body); `query` carries title/alt/folder. */
  upload: (path, file, { method = 'POST', query } = {}) => request(path, { method, body: file, query, headers: { 'X-File-Name': encodeURIComponent(file.name || 'image') } }),
  url: (path, query) => `${BASE}${path}${query ? '?' + new URLSearchParams(Object.entries(query).filter(([, v]) => v)).toString() : ''}`,
};
