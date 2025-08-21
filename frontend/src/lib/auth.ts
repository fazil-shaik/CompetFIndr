import axios from 'axios';
import Cookies from 'js-cookie';
import { AuthResponse, User } from '../types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const authApi = axios.create({
  baseURL: `${API_BASE_URL}/api/auth`,
});

// Add token to requests
authApi.interceptors.request.use((config) => {
  const token = Cookies.get('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const auth = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await authApi.post('/login', { email, password });
    const { token, user } = response.data;
    
    // Store token in cookie
    Cookies.set('token', token, { expires: 7 });
    
    return { token, user };
  },

  async register(email: string, password: string): Promise<AuthResponse> {
    const response = await authApi.post('/register', { email, password });
    const { token, user } = response.data;
    
    // Store token in cookie
    Cookies.set('token', token, { expires: 7 });
    
    return { token, user };
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      const response = await authApi.get('/me');
      return response.data.user;
    } catch (error) {
      return null;
    }
  },

  logout() {
    Cookies.remove('token');
  },

  getToken(): string | undefined {
    return Cookies.get('token');
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
};