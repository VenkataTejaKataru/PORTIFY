const API_BASE = import.meta.env.VITE_API_URL || '/api';

const ACCESS_KEY = 'portify_access_token';
const REFRESH_KEY = 'portify_refresh_token';

export const tokenStore = {
  getAccess: () => localStorage.getItem(ACCESS_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  set: (access, refresh) => {
    if (access) localStorage.setItem(ACCESS_KEY, access);
    if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.status = status;
    this.data = data;
    this.isNetworkError = status === 0;
  }
}

async function rawRequest(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const token = tokenStore.getAccess();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch {
    throw new ApiError('Cannot reach the PORTIFY backend API. Start the backend server or use Demo Sandbox.', 0);
  }

  if (options.responseType === 'blob') {
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new ApiError(errData.message || `Request failed (${res.status})`, res.status, errData);
    }
    return res.blob();
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.message || `Request failed (${res.status})`, res.status, data);
  }
  return data;
}

export async function apiRequest(path, options = {}) {
  try {
    return await rawRequest(path, options);
  } catch (err) {
    if (err.status === 401 && !options._retried && tokenStore.getRefresh()) {
      try {
        const refreshed = await rawRequest('/auth/refresh', {
          method: 'POST',
          body: JSON.stringify({ refreshToken: tokenStore.getRefresh() }),
        });
        if (refreshed.data?.accessToken) {
          tokenStore.set(refreshed.data.accessToken, refreshed.data.refreshToken);
          return await rawRequest(path, { ...options, _retried: true });
        }
      } catch {
        tokenStore.clear();
      }
    }
    throw err;
  }
}

export const api = {
  health: () => apiRequest('/health'),
  auth: {
    signup: (body) => apiRequest('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
    login: (body) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    logout: () => apiRequest('/auth/logout', { method: 'POST' }),
    me: () => apiRequest('/auth/me'),
    updateProfile: (body) => apiRequest('/auth/profile', { method: 'PATCH', body: JSON.stringify(body) }),
    forgotPassword: (email) => apiRequest('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
    resetPassword: (body) => apiRequest('/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),
    verifyEmail: (token) => apiRequest('/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) }),
  },
  portfolios: {
    list: () => apiRequest('/portfolios'),
    get: (id) => apiRequest(`/portfolios/${id}`),
    create: (body) => apiRequest('/portfolios', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => apiRequest(`/portfolios/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    remove: (id) => apiRequest(`/portfolios/${id}`, { method: 'DELETE' }),
    publish: (id, isPublished) => apiRequest(`/portfolios/${id}/publish`, { method: 'POST', body: JSON.stringify({ isPublished }) }),
    checkSlug: (slug, excludeId = '') => apiRequest(`/portfolios/check-slug?slug=${encodeURIComponent(slug)}&excludeId=${encodeURIComponent(excludeId)}`),
    getPublic: (slug) => apiRequest(`/portfolios/public/${encodeURIComponent(slug)}`),
  },
  templates: {
    list: (category = 'All') => apiRequest(`/templates${category !== 'All' ? `?category=${encodeURIComponent(category)}` : ''}`),
  },
  ai: {
    status: () => apiRequest('/ai/status'),
    generate: (body) => apiRequest('/ai/generate', { method: 'POST', body: JSON.stringify(body) }),
  },
  resumes: {
    list: () => apiRequest('/resumes'),
    create: (body) => apiRequest('/resumes', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => apiRequest(`/resumes/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    remove: (id) => apiRequest(`/resumes/${id}`, { method: 'DELETE' }),
    exportPdf: (body) => apiRequest('/resumes/export-pdf', { method: 'POST', body: JSON.stringify(body), responseType: 'blob' }),
  },
  analytics: {
    overview: () => apiRequest('/analytics/overview'),
    activity: () => apiRequest('/analytics/activity'),
    track: (body) => apiRequest('/analytics/track', { method: 'POST', body: JSON.stringify(body) }),
  },
  integrations: {
    status: () => apiRequest('/integrations/status'),
    github: (username) => apiRequest(`/integrations/github/${encodeURIComponent(username)}`),
    uploadImage: (file) => {
      const fd = new FormData();
      fd.append('image', file);
      return apiRequest('/integrations/upload', { method: 'POST', body: fd });
    },
  },
  admin: {
    stats: () => apiRequest('/admin/stats'),
    users: () => apiRequest('/admin/users'),
    updateUser: (id, body) => apiRequest(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    portfolios: () => apiRequest('/admin/portfolios'),
    updateTemplate: (id, body) => apiRequest(`/admin/templates/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    logs: () => apiRequest('/admin/logs'),
  },
};
