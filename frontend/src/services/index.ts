import { authRequest, request } from './api';
import type { ApiResponse, Badge, Recommendation, EducationArticle, User } from '../types';

export const badgesService = {
  async getMine(): Promise<Badge[]> {
    const res = await authRequest<ApiResponse<{ badges: Badge[] }>>('/api/badges/mine');
    return res.data!.badges;
  },
};

export const recommendationsService = {
  async getAll(): Promise<Recommendation[]> {
    const res = await authRequest<ApiResponse<{ recommendations: Recommendation[] }>>('/api/recommendations');
    return res.data!.recommendations;
  },

  async updateStatus(id: string, status: 'accepted' | 'completed' | 'dismissed'): Promise<void> {
    await authRequest<ApiResponse>(`/api/recommendations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};

export const educationService = {
  async getArticles(category?: string): Promise<EducationArticle[]> {
    const qs = category ? `?category=${encodeURIComponent(category)}` : '';
    const res = await request<ApiResponse<{ articles: EducationArticle[] }>>(`/api/education${qs}`);
    return res.data!.articles;
  },

  async getArticle(slug: string): Promise<EducationArticle> {
    const res = await request<ApiResponse<{ article: EducationArticle }>>(`/api/education/${slug}`);
    return res.data!.article;
  },
};

export const usersService = {
  async updateProfile(data: { name?: string; goal_monthly_kg?: number; avatar_color?: string }): Promise<User> {
    const res = await authRequest<ApiResponse<{ user: User }>>('/api/users/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
    return res.data!.user;
  },
};
