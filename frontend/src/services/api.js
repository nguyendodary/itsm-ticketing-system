const API_URL = '/api';

function getToken() {
  return localStorage.getItem('token');
}

function getAuthHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
      ...options.headers
    },
    ...options
  };

  const response = await fetch(url, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

// Auth API
export const authAPI = {
  register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  getProfile: () => request('/auth/profile')
};

// Users API
export const usersAPI = {
  getAll: () => request('/users'),
  getById: (id) => request(`/users/${id}`),
  create: (userData) => request('/users', { method: 'POST', body: JSON.stringify(userData) }),
  update: (id, userData) => request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(userData) }),
  delete: (id) => request(`/users/${id}`, { method: 'DELETE' })
};

// Incidents API
export const incidentsAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/incidents${query ? `?${query}` : ''}`);
  },
  getById: (id) => request(`/incidents/${id}`),
  create: (data) => request('/incidents', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/incidents/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/incidents/${id}`, { method: 'DELETE' }),
  getStats: () => request('/incidents/stats')
};

// Problems API
export const problemsAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/problems${query ? `?${query}` : ''}`);
  },
  getById: (id) => request(`/problems/${id}`),
  create: (data) => request('/problems', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/problems/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/problems/${id}`, { method: 'DELETE' })
};

// Changes API
export const changesAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/changes${query ? `?${query}` : ''}`);
  },
  getById: (id) => request(`/changes/${id}`),
  create: (data) => request('/changes', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/changes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  approve: (id) => request(`/changes/${id}/approve`, { method: 'POST' }),
  delete: (id) => request(`/changes/${id}`, { method: 'DELETE' })
};

export default { authAPI, usersAPI, incidentsAPI, problemsAPI, changesAPI };
