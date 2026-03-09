import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Change this to your backend URL
const BASE_URL = 'http://192.168.1.100:5000/api'; // Update with your server IP

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired - clear storage
      await AsyncStorage.multiRemove(['auth_token', 'user_data']);
      // Navigation will be handled by auth store
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (username: string, password: string) =>
    api.post('/auth/login', { username, password }),

  register: (data: {
    username: string;
    email: string;
    password: string;
    first_name?: string;
    last_name?: string;
    role?: string;
  }) => api.post('/auth/register', data),

  getMe: () => api.get('/auth/me'),

  updateProfile: (data: {
    first_name?: string;
    last_name?: string;
    phone?: string;
  }) => api.put('/auth/profile', data),

  changePassword: (current_password: string, new_password: string) =>
    api.put('/auth/change-password', { current_password, new_password }),
};

// Products API
export const productsAPI = {
  getAll: (params?: {
    search?: string;
    category_id?: number;
    stock_status?: string;
    page?: number;
    limit?: number;
    sort?: string;
    order?: string;
  }) => api.get('/products', { params }),

  getById: (id: number) => api.get(`/products/${id}`),

  scanCode: (code: string) => api.get(`/products/scan/${code}`),

  create: (data: {
    name: string;
    sku?: string;
    barcode?: string;
    qr_code?: string;
    description?: string;
    category_id?: number;
    purchase_price?: number;
    sale_price?: number;
    quantity?: number;
    min_quantity?: number;
    max_quantity?: number;
    unit?: string;
    location?: string;
  }) => api.post('/products', data),

  update: (id: number, data: Partial<{
    name: string;
    sku: string;
    barcode: string;
    description: string;
    category_id: number;
    purchase_price: number;
    sale_price: number;
    min_quantity: number;
    max_quantity: number;
    unit: string;
    location: string;
  }>) => api.put(`/products/${id}`, data),

  delete: (id: number) => api.delete(`/products/${id}`),

  uploadImage: (id: number, formData: FormData) =>
    api.post(`/products/${id}/image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

// Stock API
export const stockAPI = {
  stockIn: (data: {
    product_id: number;
    quantity: number;
    unit_price?: number;
    supplier?: string;
    invoice_number?: string;
    notes?: string;
  }) => api.post('/stock/in', data),

  stockOut: (data: {
    product_id: number;
    quantity: number;
    unit_price?: number;
    destination?: string;
    reason?: string;
    notes?: string;
  }) => api.post('/stock/out', data),

  getHistory: (params?: {
    type?: 'IN' | 'OUT';
    product_id?: number;
    start_date?: string;
    end_date?: string;
    page?: number;
    limit?: number;
  }) => api.get('/stock/history', { params }),
};

// Dashboard API
export const dashboardAPI = {
  getSummary: () => api.get('/dashboard'),
};

// Reports API
export const reportsAPI = {
  getReports: (params?: {
    type?: string;
    start_date?: string;
    end_date?: string;
  }) => api.get('/reports', { params }),

  exportCSV: (params?: {
    type?: string;
    start_date?: string;
    end_date?: string;
  }) => api.get('/reports/export/csv', {
    params,
    responseType: 'blob',
  }),

  exportPDF: (params?: { type?: string }) =>
    api.get('/reports/export/pdf', {
      params,
      responseType: 'blob',
    }),

  getCategories: () => api.get('/reports/categories'),
};

// Categories API
export const categoriesAPI = {
  getAll: () => api.get('/categories'),

  create: (data: {
    name: string;
    description?: string;
    color?: string;
    icon?: string;
  }) => api.post('/categories', data),

  update: (id: number, data: Partial<{
    name: string;
    description: string;
    color: string;
    icon: string;
  }>) => api.put(`/categories/${id}`, data),

  delete: (id: number) => api.delete(`/categories/${id}`),
};

export default api;
