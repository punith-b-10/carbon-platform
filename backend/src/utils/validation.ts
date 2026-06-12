import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password is too long')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name is too long')
    .trim()
    .regex(/^[a-zA-Z\s'-]+$/, 'Name contains invalid characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

export const emissionLogSchema = z.object({
  category: z.enum(['transportation', 'energy', 'food', 'shopping']),
  activity: z.string().min(1).max(50).trim(),
  value: z.number().positive('Value must be positive').max(100000),
  unit: z.string().min(1).max(20).trim(),
  co2_kg: z.number().min(0).max(100000),
  notes: z.string().max(500).trim().optional(),
  logged_at: z.string().datetime().optional(),
});

export const updateUserSchema = z.object({
  name: z
    .string()
    .min(2)
    .max(50)
    .trim()
    .regex(/^[a-zA-Z\s'-]+$/)
    .optional(),
  goal_monthly_kg: z.number().min(10).max(10000).optional(),
  avatar_color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color')
    .optional(),
});

export const paginationSchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
});

export const recommendationActionSchema = z.object({
  status: z.enum(['accepted', 'completed', 'dismissed']),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type EmissionLogInput = z.infer<typeof emissionLogSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type RecommendationActionInput = z.infer<typeof recommendationActionSchema>;
