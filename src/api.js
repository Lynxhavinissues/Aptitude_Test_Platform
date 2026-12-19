function extractErrorMessage(payload, fallback) {
  if (!payload) return fallback;
  if (typeof payload.error === 'string') {
    if (Array.isArray(payload.details) && payload.details.length) {
      return `${payload.error} ${payload.details.join(' ')}`;
    }
    return payload.error;
  }
  if (typeof payload.detail === 'string') return payload.detail;
  if (payload.detail && typeof payload.detail === 'object') {
    if (typeof payload.detail.error === 'string') {
      const extra = Array.isArray(payload.detail.details)
        ? ' ' + payload.detail.details.join(' ')
        : '';
      return payload.detail.error + extra;
    }
    if (Array.isArray(payload.detail)) {
      return payload.detail.map((d) => d.msg || String(d)).join(', ');
    }
  }
  return fallback;
}

export async function apiRequest(apiBase, path, options = {}, token = '') {
  const url = `${apiBase.replace(/\/+$/, '')}${path}`;
  const headers = { ...(options.headers || {}) };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(url, {
    ...options,
    headers,
    body:
      options.body && !(options.body instanceof FormData) && typeof options.body !== 'string'
        ? JSON.stringify(options.body)
        : options.body,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    throw new Error(extractErrorMessage(data, `Request failed (${res.status})`));
  }
  return data;
}
