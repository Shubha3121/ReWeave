import { api } from './client';

export const authApi = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me'),
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
  getDashboard: () => api.get('/auth/dashboard'),
  listUsers: (role) => api.get(`/auth/users${role ? `?role=${role}` : ''}`),
  updateUserRole: (userId, role) => api.put(`/auth/users/${userId}/role`, { role }),
  toggleUserStatus: (userId, isActive) => api.put(`/auth/users/${userId}/status`, { isActive }),
};

export const batchApi = {
  register: (batchData) => api.post('/batches/register', batchData),
  getMyDonations: () => api.get('/batches/my-donations'),
  getAllBatches: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/batches${query ? `?${query}` : ''}`);
  },
  getBatchDetails: (batchId) => api.get(`/batches/${batchId}`),
  updateBatch: (batchId, data) => api.put(`/batches/${batchId}`, data),
  cancelBatch: (batchId) => api.delete(`/batches/${batchId}`),
  bookBatch: (batchId, data) => api.put(`/batches/${batchId}/book`, data),
  collectBatch: (batchId, data) => api.put(`/batches/${batchId}/collect`, data),
  getRecommendation: (batchId, data) => api.post(`/batches/${batchId}/recommend`, data),
  classifyBatch: (batchId, data) => api.put(`/batches/${batchId}/classify`, data),
  recoverDirect: (batchId, data) => api.post(`/batches/${batchId}/recover`, data),
  getInventory: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/batches/inventory${query ? `?${query}` : ''}`);
  },
  uploadImage: (formData) => api.upload('/batches/upload-image', formData),
};

export const organizationApi = {
  register: (orgData) => api.post('/organizations/register', orgData),
  listOrganizations: (status) => api.get(`/organizations${status ? `?status=${status}` : ''}`),
  getProfile: (orgId) => api.get(`/organizations/${orgId}`),
  updateProfile: (orgId, data) => api.put(`/organizations/${orgId}`, data),
  verifyOrganization: (orgId, status) => api.put(`/organizations/${orgId}/verify`, { verificationStatus: status }),
};

export const requestApi = {
  createRequest: (data) => api.post('/requests', data),
  getMyRequests: () => api.get('/requests/my-requests'),
  getAllocated: () => api.get('/requests/allocated'),
  getAllRequests: (status) => api.get(`/requests${status ? `?status=${status}` : ''}`),
  approveRequest: (requestId, data) => api.put(`/requests/${requestId}/approve`, data),
  rejectRequest: (requestId, reason) => api.put(`/requests/${requestId}/reject`, { reason }),
  cancelRequest: (requestId) => api.put(`/requests/${requestId}/cancel`),
};

export const recoveryApi = {
  recordActivity: (data) => api.post('/recoveries', data),
  getMyHistory: () => api.get('/recoveries/my-history'),
  getAllRecoveries: (status) => api.get(`/recoveries${status ? `?status=${status}` : ''}`),
  verifyRecovery: (recoveryId, action, notes) => api.put(`/recoveries/${recoveryId}/verify`, { action, notes }),
};

export const categoryApi = {
  listCategories: () => api.get('/categories'),
  addCategory: (data) => api.post('/categories', data),
  updateCategory: (catId, data) => api.put(`/categories/${catId}`, data),
  deleteCategory: (catId) => api.delete(`/categories/${catId}`),
};

export const statsApi = {
  getSustainability: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return api.get(`/stats/sustainability${query ? `?${query}` : ''}`);
  },
  getCharts: () => api.get('/stats/charts'),
  exportCsv: async () => {
    const blob = await api.get('/stats/export-csv');
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reweave_sustainability_report_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  },
};

export const notificationApi = {
  getNotifications: (unreadOnly = false) => api.get(`/notifications${unreadOnly ? '?unread=true' : ''}`),
  markRead: (notifId) => api.put(`/notifications/${notifId}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};
