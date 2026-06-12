import { authRequest } from './api';
import type { ApiResponse, EmissionLog, PaginatedResponse } from '../types';

export interface CreateEmissionData {
  category: string;
  activity: string;
  value: number;
  unit: string;
  co2_kg: number;
  notes?: string;
  logged_at?: string;
}

export interface GetEmissionsParams {
  page?: number;
  limit?: number;
  category?: string;
  startDate?: string;
  endDate?: string;
}

export const emissionsService = {
  async create(data: CreateEmissionData): Promise<EmissionLog> {
    const res = await authRequest<ApiResponse<{ log: EmissionLog }>>('/api/emissions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data!.log;
  },

  async getAll(params: GetEmissionsParams = {}): Promise<PaginatedResponse<EmissionLog>> {
    const search = new URLSearchParams();
    if (params.page) search.set('page', String(params.page));
    if (params.limit) search.set('limit', String(params.limit));
    if (params.category) search.set('category', params.category);
    if (params.startDate) search.set('startDate', params.startDate);
    if (params.endDate) search.set('endDate', params.endDate);

    const qs = search.toString();
    const res = await authRequest<ApiResponse<PaginatedResponse<EmissionLog>>>(
      `/api/emissions${qs ? `?${qs}` : ''}`
    );
    return res.data!;
  },

  async delete(id: string): Promise<void> {
    await authRequest<ApiResponse>(`/api/emissions/${id}`, { method: 'DELETE' });
  },
};
