const API_BASE_URL = 'http://localhost:5000/api';

const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
};

export const api = {
  // Auth
  login: (email, password) => 
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
    
  register: (name, email, password, address) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, address }),
    }),
    
  changePassword: (newPassword) =>
    apiRequest('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ newPassword }),
    }),

  // Admin
  getStats: () => apiRequest('/admin/dashboard-stats'),
  
  addStore: (storeData) =>
    apiRequest('/admin/stores', {
      method: 'POST',
      body: JSON.stringify(storeData),
    }),
    
  addUser: (userData) =>
    apiRequest('/admin/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),
    
  getAdminStores: (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return apiRequest(`/admin/stores?${params}`);
  },
  
  getAdminUsers: (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return apiRequest(`/admin/users?${params}`);
  },

  // Normal User
  getUserStores: (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return apiRequest(`/user/stores?${params}`);
  },
  
  submitRating: (storeId, rating) =>
    apiRequest('/user/ratings', {
      method: 'POST',
      body: JSON.stringify({ storeId, rating }),
    }),

  // Store Owner
  getStoreOwnerDashboard: (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return apiRequest(`/store-owner/dashboard?${params}`);
  },
};
