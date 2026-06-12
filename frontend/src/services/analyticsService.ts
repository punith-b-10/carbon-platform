import { authRequest } from './api';
import type { ApiResponse, DashboardStats, ChartDataPoint, MonthlyDataPoint } from '../types';

export const analyticsService = {
  async getDashboard(): Promise<DashboardStats> {
    const res = await authRequest<ApiResponse<{ stats: DashboardStats }>>('/api/analytics/dashboard');
    return res.data!.stats;
  },

  async getWeekly(): Promise<ChartDataPoint[]> {
    const res = await authRequest<ApiResponse<{ chart: ChartDataPoint[] }>>('/api/analytics/weekly');
    return res.data!.chart;
  },

  async getMonthly(): Promise<MonthlyDataPoint[]> {
    const res = await authRequest<ApiResponse<{ chart: MonthlyDataPoint[] }>>('/api/analytics/monthly');
    return res.data!.chart;
  },
};
