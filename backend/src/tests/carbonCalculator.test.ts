import { describe, it, expect } from 'vitest';
import { calculateCO2, calculateSustainabilityScore, getActivityUnit } from '../utils/carbonCalculator';

describe('calculateCO2', () => {
  it('calculates car emissions correctly', () => {
    expect(calculateCO2('transportation', 'car', 100)).toBe(21);
  });

  it('returns 0 for bike (zero emissions)', () => {
    expect(calculateCO2('transportation', 'bike', 100)).toBe(0);
  });

  it('calculates flight emissions', () => {
    expect(calculateCO2('transportation', 'flight_short', 1000)).toBe(255);
  });

  it('calculates electricity emissions', () => {
    expect(calculateCO2('energy', 'electricity', 100)).toBe(23.3);
  });

  it('calculates food emissions for meat-heavy diet', () => {
    expect(calculateCO2('food', 'meat_heavy', 1)).toBe(7.19);
  });

  it('calculates vegan diet emissions', () => {
    expect(calculateCO2('food', 'vegan', 1)).toBe(1.5);
  });

  it('calculates clothing shopping emissions', () => {
    expect(calculateCO2('shopping', 'clothing', 2)).toBe(12.6);
  });

  it('returns 0 for unknown category', () => {
    expect(calculateCO2('unknown', 'car', 100)).toBe(0);
  });

  it('returns 0 for unknown activity', () => {
    expect(calculateCO2('transportation', 'rocket', 100)).toBe(0);
  });
});

describe('calculateSustainabilityScore', () => {
  it('returns 100 for 0 kg', () => {
    expect(calculateSustainabilityScore(0)).toBe(100);
  });

  it('returns 0 for 800+ kg', () => {
    expect(calculateSustainabilityScore(800)).toBe(0);
    expect(calculateSustainabilityScore(1000)).toBe(0);
  });

  it('returns ~79 for 167kg (2t/year target)', () => {
    const score = calculateSustainabilityScore(167);
    expect(score).toBeGreaterThan(75);
    expect(score).toBeLessThan(85);
  });

  it('returns ~50 for 400kg (global average)', () => {
    const score = calculateSustainabilityScore(400);
    expect(score).toBe(50);
  });

  it('score decreases as emissions increase', () => {
    const low = calculateSustainabilityScore(100);
    const mid = calculateSustainabilityScore(300);
    const high = calculateSustainabilityScore(600);
    expect(low).toBeGreaterThan(mid);
    expect(mid).toBeGreaterThan(high);
  });
});

describe('getActivityUnit', () => {
  it('returns km for car transportation', () => {
    expect(getActivityUnit('transportation', 'car')).toBe('km');
  });

  it('returns kWh for electricity', () => {
    expect(getActivityUnit('energy', 'electricity')).toBe('kWh');
  });

  it('returns days for food', () => {
    expect(getActivityUnit('food', 'vegan')).toBe('days');
  });

  it('returns items for clothing', () => {
    expect(getActivityUnit('shopping', 'clothing')).toBe('items');
  });

  it('returns fallback for unknown', () => {
    expect(getActivityUnit('unknown', 'thing')).toBe('units');
  });
});
