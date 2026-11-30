const BASE_URL = '/api';

export async function apiRequest(endpoint, method = 'GET', data = null, customHeaders = {}) {
  const token = localStorage.getItem('reweave_token');
  const headers = {
    ...customHeaders,
  };

  if (!(data instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options = {
    method,
    headers,
  };

  if (data) {
    if (data instanceof FormData) {
      options.body = data;
    } else {
      options.body = JSON.stringify(data);
    }
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    
    // Check for file download response (e.g. CSV export)
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('text/csv')) {
      const blob = await response.blob();
      return blob;
    }

    const json = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMessage = json.error || (json.details && json.details.join(', ')) || `HTTP ${response.status} Error`;
      const err = new Error(errorMessage);
      err.status = response.status;
      err.data = json;
      throw err;
    }

    return json;
  } catch (error) {
    console.error(`API Error on [${method}] ${endpoint}:`, error);
    throw error;
  }
}

export const api = {
  get: (endpoint) => apiRequest(endpoint, 'GET'),
  post: (endpoint, data) => apiRequest(endpoint, 'POST', data),
  put: (endpoint, data) => apiRequest(endpoint, 'PUT', data),
  delete: (endpoint) => apiRequest(endpoint, 'DELETE'),
  upload: (endpoint, formData) => apiRequest(endpoint, 'POST', formData),
};
