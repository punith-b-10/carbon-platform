export const EMISSION_FACTORS = {
  transportation: {
    car: { factor: 0.21, unit: 'km', label: 'Car', icon: '🚗' },
    bike: { factor: 0.0, unit: 'km', label: 'Bicycle', icon: '🚲' },
    bus: { factor: 0.089, unit: 'km', label: 'Bus', icon: '🚌' },
    train: { factor: 0.041, unit: 'km', label: 'Train', icon: '🚆' },
    flight_short: { factor: 0.255, unit: 'km', label: 'Short-haul Flight', icon: '✈️' },
    flight_long: { factor: 0.195, unit: 'km', label: 'Long-haul Flight', icon: '🌍' },
  },
  energy: {
    electricity: { factor: 0.233, unit: 'kWh', label: 'Electricity', icon: '⚡' },
    lpg: { factor: 1.63, unit: 'litres', label: 'LPG', icon: '🔥' },
    gas: { factor: 2.03, unit: 'm³', label: 'Natural Gas', icon: '🌡️' },
  },
  food: {
    vegan: { factor: 1.5, unit: 'days', label: 'Vegan', icon: '🥗' },
    vegetarian: { factor: 2.5, unit: 'days', label: 'Vegetarian', icon: '🥦' },
    mixed: { factor: 4.5, unit: 'days', label: 'Mixed Diet', icon: '🍱' },
    meat_heavy: { factor: 7.19, unit: 'days', label: 'Meat-heavy', icon: '🥩' },
  },
  shopping: {
    clothing: { factor: 6.3, unit: 'items', label: 'Clothing', icon: '👕' },
    electronics: { factor: 300.0, unit: 'devices', label: 'Electronics', icon: '📱' },
    general: { factor: 2.0, unit: '£10 spent', label: 'General Shopping', icon: '🛍️' },
  },
} as const;

export type TransportActivity = keyof typeof EMISSION_FACTORS.transportation;
export type EnergyActivity = keyof typeof EMISSION_FACTORS.energy;
export type FoodActivity = keyof typeof EMISSION_FACTORS.food;
export type ShoppingActivity = keyof typeof EMISSION_FACTORS.shopping;

export function calculateCO2(category: string, activity: string, value: number): number {
  const cats = EMISSION_FACTORS as Record<string, Record<string, { factor: number }>>;
  const factor = cats[category]?.[activity]?.factor;
  if (factor === undefined) return 0;
  return Math.round(value * factor * 100) / 100;
}

export function getActivityInfo(category: string, activity: string) {
  const cats = EMISSION_FACTORS as Record<string, Record<string, { factor: number; unit: string; label: string; icon: string }>>;
  return cats[category]?.[activity];
}

export const CATEGORY_COLORS: Record<string, string> = {
  transportation: '#16A34A',
  energy: '#0EA5E9',
  food: '#F59E0B',
  shopping: '#8B5CF6',
};

export const CATEGORY_LABELS: Record<string, string> = {
  transportation: 'Transportation',
  energy: 'Energy',
  food: 'Food',
  shopping: 'Shopping',
};

export const CATEGORY_ICONS: Record<string, string> = {
  transportation: '🚗',
  energy: '⚡',
  food: '🥗',
  shopping: '🛍️',
};

export function formatCO2(kg: number): string {
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)}t`;
  return `${kg.toFixed(1)}kg`;
}

export function getSustainabilityLabel(score: number): { label: string; color: string } {
  if (score >= 80) return { label: 'Excellent', color: '#16A34A' };
  if (score >= 60) return { label: 'Good', color: '#22C55E' };
  if (score >= 40) return { label: 'Fair', color: '#F59E0B' };
  if (score >= 20) return { label: 'Poor', color: '#F97316' };
  return { label: 'Critical', color: '#EF4444' };
}
