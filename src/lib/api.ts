import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_URL}/api/auth/refresh`, {
            refreshToken,
          });

          const { accessToken, refreshToken: newRefreshToken } = response.data;
          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);

          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: (data: { email: string; password: string; companyName?: string; country?: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),
  logout: (refreshToken: string) =>
    api.post('/auth/logout', { refreshToken }),
};

// Wallet API
export const walletApi = {
  getAll: () => api.get('/wallets'),
  create: (data: { address: string; label?: string }) =>
    api.post('/wallets', data),
  update: (id: string, data: { label?: string; isPrimary?: boolean }) =>
    api.put(`/wallets/${id}`, data),
  delete: (id: string) => api.delete(`/wallets/${id}`),
  validate: (address: string) => api.get(`/wallets/validate/${address}`),
};

// Invoice API
export const invoiceApi = {
  getAll: (status?: string) =>
    api.get('/invoices', { params: { status } }),
  get: (id: string) => api.get(`/invoices/${id}`),
  create: (data: {
    title: string;
    amount: number;
    expirationHours: number;
    walletId?: string;
    clientName?: string;
    clientEmail?: string;
    notes?: string;
  }) => api.post('/invoices', data),
  update: (id: string, data: { title?: string; clientName?: string; clientEmail?: string; notes?: string }) =>
    api.put(`/invoices/${id}`, data),
  cancel: (id: string) => api.delete(`/invoices/${id}`),
};

// Public Pay API (no auth)
export const payApi = {
  getInvoice: (shortCode: string) =>
    axios.get(`${API_URL}/api/pay/${shortCode}`),
};

// Dashboard API
export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
};

// Plans API (public)
export const plansApi = {
  getAll: () => api.get('/plans'),
  get: (idOrSlug: string) => api.get(`/plans/${idOrSlug}`),
};

// Subscriptions API
export const subscriptionsApi = {
  getCurrent: () => api.get('/subscriptions/current'),
  getAll: () => api.get('/subscriptions'),
  create: (data: {
    planId: string;
    billingCycle: 'monthly' | 'yearly';
    paymentTxSignature?: string;
    paymentWalletAddress?: string;
  }) => api.post('/subscriptions', data),
  upgrade: (data: {
    newPlanId: string;
    billingCycle: 'monthly' | 'yearly';
    paymentTxSignature?: string;
    paymentWalletAddress?: string;
  }) => api.post('/subscriptions/upgrade', data),
  cancel: (reason?: string) => api.post('/subscriptions/cancel', { reason }),
  canCreateInvoice: () => api.get('/subscriptions/can-create-invoice'),
  getUsage: () => api.get('/subscriptions/usage'),
};

// API Keys API
export const apiKeysApi = {
  getAll: () => api.get('/apikeys'),
  create: (name: string) => api.post('/apikeys', { name }),
  revoke: (id: string) => api.delete(`/apikeys/${id}`),
};

// Webhooks API
export const webhooksApi = {
  getAll: () => api.get('/webhooks'),
  create: (data: { url: string; events: string[] }) => api.post('/webhooks', data),
  update: (id: string, data: { url?: string; events?: string[]; isActive?: boolean }) =>
    api.put(`/webhooks/${id}`, data),
  delete: (id: string) => api.delete(`/webhooks/${id}`),
  getDeliveries: (id: string, limit?: number) =>
    api.get(`/webhooks/${id}/deliveries`, { params: { limit } }),
  test: (id: string) => api.post(`/webhooks/${id}/test`),
  regenerateSecret: (id: string) => api.post(`/webhooks/${id}/regenerate-secret`),
  getEvents: () => api.get('/webhooks/events'),
};
