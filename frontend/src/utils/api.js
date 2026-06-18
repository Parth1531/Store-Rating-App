const API_BASE = '/api';

const getToken = () => localStorage.getItem('token');

const request = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    const message = data.message || data.errors?.[0]?.message || 'Request failed';
    throw new Error(message);
  }

  return data;
};

export const api = {
  auth: {
    signup: (body) => request('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
    login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    me: () => request('/auth/me'),
    updatePassword: (body) => request('/auth/password', { method: 'PUT', body: JSON.stringify(body) }),
  },
  admin: {
    dashboard: () => request('/admin/dashboard'),
    getUsers: (params) => request(`/admin/users?${new URLSearchParams(params)}`),
    getUser: (id) => request(`/admin/users/${id}`),
    createUser: (body) => request('/admin/users', { method: 'POST', body: JSON.stringify(body) }),
    getStores: (params) => request(`/admin/stores?${new URLSearchParams(params)}`),
    createStore: (body) => request('/admin/stores', { method: 'POST', body: JSON.stringify(body) }),
  },
  stores: {
    list: (params) => request(`/stores?${new URLSearchParams(params)}`),
    ownerDashboard: () => request('/stores/owner/dashboard'),
  },
  ratings: {
    submit: (body) => request('/ratings', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/ratings/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  },
};

export default api;
