export interface User {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  avatar_color: string;
  points: number;
  streak_days: number;
  last_log_date: string | null;
  sustainability_score: number;
  goal_monthly_kg: number;
  created_at: string;
  updated_at: string;
}

export interface UserPublic {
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

export interface EmissionLog {
  id: string;
  user_id: string;
  category: 'transportation' | 'energy' | 'food' | 'shopping';
  activity: string;
  value: number;
  unit: string;
  co2_kg: number;
  notes: string | null;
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
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_id: string;
  earned_at: string;
  badge?: Badge;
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
  tags: string;
}

export interface UserRecommendation {
  id: string;
  user_id: string;
  recommendation_id: string;
  status: 'pending' | 'accepted' | 'completed' | 'dismissed';
  created_at: string;
  updated_at: string;
  recommendation?: Recommendation;
}

export interface EducationArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  read_time_minutes: number;
  tags: string;
  published_at: string;
}

export interface AuthTokenPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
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
