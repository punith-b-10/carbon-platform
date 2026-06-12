export interface User {
  id: string;
  email: string;
  name: string;
  avatar_color: string;
  points: number;
  streak_days: number;
  sustainability_score: number;
  goal_monthly_kg: number;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface EmissionLog {
  id: string;
  user_id: string;
  category: 'transportation' | 'energy' | 'food' | 'shopping';
  activity: string;
  value: number;
  unit: string;
  co2_kg: number;
  notes?: string;
  logged_at: string;
  created_at: string;
}

export interface Badge {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  points_required: number;
  condition_type: string;
  condition_value: number;
  earned: boolean;
  earned_at: string | null;
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  category: string;
  potential_co2_savings_kg: number;
  cost_impact: 'saves' | 'neutral' | 'costs';
  cost_amount: number | null;
  difficulty: 'easy' | 'medium' | 'hard';
  environmental_score: number;
  icon: string;
  tags: string[];
  user_status: 'pending' | 'accepted' | 'completed' | 'dismissed';
}

export interface EducationArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content?: string;
  category: string;
  read_time_minutes: number;
  tags: string[];
  published_at: string;
}

export interface DashboardStats {
  total_co2_kg: number;
  weekly_co2_kg: number;
  monthly_co2_kg: number;
  daily_average_kg: number;
  sustainability_score: number;
  streak_days: number;
  points: number;
  goal_monthly_kg: number;
  goal_progress_percent: number;
  reduction_vs_last_month: number;
  category_breakdown: CategoryBreakdown[];
}

export interface CategoryBreakdown {
  category: string;
  co2_kg: number;
  percentage: number;
  count: number;
}

export interface ChartDataPoint {
  date: string;
  co2_kg: number;
  transportation: number;
  energy: number;
  food: number;
  shopping: number;
}

export interface MonthlyDataPoint extends ChartDataPoint {
  month: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  details?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export type Category = 'transportation' | 'energy' | 'food' | 'shopping';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type CostImpact = 'saves' | 'neutral' | 'costs';
