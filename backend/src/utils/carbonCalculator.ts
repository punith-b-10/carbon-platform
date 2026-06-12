// CO₂ emission factors (kg CO₂ per unit)
export const EMISSION_FACTORS = {
  transportation: {
    car: 0.21,           // kg CO₂ per km (average petrol car)
    bike: 0.0,           // kg CO₂ per km (zero emissions)
    bus: 0.089,          // kg CO₂ per km per passenger
    train: 0.041,        // kg CO₂ per km per passenger
    flight_short: 0.255, // kg CO₂ per km per passenger (short haul <3000km)
    flight_long: 0.195,  // kg CO₂ per km per passenger (long haul)
  },
  energy: {
    electricity: 0.233,  // kg CO₂ per kWh (UK grid average)
    lpg: 1.63,           // kg CO₂ per litre
    gas: 2.03,           // kg CO₂ per cubic meter
  },
  food: {
    vegan: 1.5,          // kg CO₂ per day
    vegetarian: 2.5,     // kg CO₂ per day
    mixed: 4.5,          // kg CO₂ per day
    meat_heavy: 7.19,    // kg CO₂ per day
  },
  shopping: {
    clothing: 6.3,       // kg CO₂ per item (average clothing)
    electronics: 300.0,  // kg CO₂ per device (average electronics)
    general: 2.0,        // kg CO₂ per £10 spent
  },
} as const;

export function calculateCO2(
  category: string,
  activity: string,
  value: number
): number {
  switch (category) {
    case 'transportation': {
      const factor = EMISSION_FACTORS.transportation[activity as keyof typeof EMISSION_FACTORS.transportation];
      return factor !== undefined ? Math.round(value * factor * 100) / 100 : 0;
    }
    case 'energy': {
      const factor = EMISSION_FACTORS.energy[activity as keyof typeof EMISSION_FACTORS.energy];
      return factor !== undefined ? Math.round(value * factor * 100) / 100 : 0;
    }
    case 'food': {
      const factor = EMISSION_FACTORS.food[activity as keyof typeof EMISSION_FACTORS.food];
      return factor !== undefined ? Math.round(value * factor * 100) / 100 : 0;
    }
    case 'shopping': {
      const factor = EMISSION_FACTORS.shopping[activity as keyof typeof EMISSION_FACTORS.shopping];
      return factor !== undefined ? Math.round(value * factor * 100) / 100 : 0;
    }
    default:
      return 0;
  }
}

export function calculateSustainabilityScore(monthlyKg: number): number {
  // Score from 0-100 based on monthly CO₂ (target: under 167kg = 2t/year)
  // Global average ~4.8t/year = 400kg/month → score 50
  // Target 2t/year = 167kg/month → score 100
  if (monthlyKg <= 0) return 100;
  if (monthlyKg >= 800) return 0;
  const score = Math.max(0, Math.min(100, Math.round(100 - (monthlyKg / 800) * 100)));
  return score;
}

export function getActivityUnit(category: string, activity: string): string {
  const units: Record<string, Record<string, string>> = {
    transportation: {
      car: 'km',
      bike: 'km',
      bus: 'km',
      train: 'km',
      flight_short: 'km',
      flight_long: 'km',
    },
    energy: {
      electricity: 'kWh',
      lpg: 'litres',
      gas: 'm³',
    },
    food: {
      vegan: 'days',
      vegetarian: 'days',
      mixed: 'days',
      meat_heavy: 'days',
    },
    shopping: {
      clothing: 'items',
      electronics: 'devices',
      general: '£10 spent',
    },
  };
  return units[category]?.[activity] ?? 'units';
}
