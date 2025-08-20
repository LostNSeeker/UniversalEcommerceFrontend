import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const API_BASE_URL = 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (data: { username: string; password: string }) => {
    const formData = new FormData();
    formData.append('username', data.username);
    formData.append('password', data.password);
    return api.post('/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
  },
  
  register: (data: {
    email: string;
    username: string;
    password: string;
    first_name?: string;
    last_name?: string;
  }) => api.post('/auth/register', data),
  
  verifyEmail: (token: string) => api.get(`/auth/verify-email?token=${token}`),
  
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  
  resetPassword: (token: string, new_password: string) =>
    api.post('/auth/reset-password', { token, new_password }),
  
  getProfile: () => api.get('/users/me'),
};

// Products API
export const productsAPI = {
  getProducts: (params?: {
    skip?: number;
    limit?: number;
    category_id?: number;
    search?: string;
  }) => api.get('/products/', { params }),
  
  getProduct: (id: number) => api.get(`/products/${id}`),
  
  getCategories: () => api.get('/products/categories'),
};

// Cart API
export const cartAPI = {
  getCart: () => api.get('/cart/'),
  
  addToCart: (data: { product_id: number; quantity: number }) =>
    api.post('/cart/', data),
  
  updateCartItem: (id: number, data: { quantity: number }) =>
    api.put(`/cart/${id}`, data),
  
  removeFromCart: (id: number) => api.delete(`/cart/${id}`),
  
  clearCart: () => api.delete('/cart/'),
  
  getCartTotal: () => api.get('/cart/total'),
};

// Orders API
export const ordersAPI = {
  getOrders: () => api.get('/orders/'),
  
  getOrder: (id: number) => api.get(`/orders/${id}`),
  
  createOrder: (data: {
    total_amount: number;
    shipping_address: string;
    payment_method?: string;
    order_items: Array<{
      product_id: number;
      quantity: number;
      price: number;
    }>;
  }) => api.post('/orders/', data),
};

// Users API
export const usersAPI = {
  getProfile: () => api.get('/users/profile'),
  
  updateProfile: (data: {
    first_name?: string;
    last_name?: string;
    email?: string;
  }) => api.put('/users/profile', data),
};

export default api;
