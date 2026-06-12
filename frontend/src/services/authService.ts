import { request } from './api';
import type { ApiResponse, User } from '../types';

interface AuthResponse {
  user: User;
  token: string;
}

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await request<ApiResponse<AuthResponse>>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return res.data!;
  },

  async register(email: string, password: string, name: string): Promise<AuthResponse> {
    const res = await request<ApiResponse<AuthResponse>>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
    return res.data!;
  },

  async getMe(token: string): Promise<User> {
    const res = await request<ApiResponse<{ user: User }>>('/api/auth/me', {}, token);
    return res.data!.user;
  },
};
