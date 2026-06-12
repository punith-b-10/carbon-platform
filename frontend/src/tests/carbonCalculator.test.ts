import { describe, it, expect } from 'vitest';
import {
  calculateCO2,
  formatCO2,
  getSustainabilityLabel,
  CATEGORY_COLORS,
  CATEGORY_LABELS,
} from '../utils/carbonCalculator';

describe('calculateCO2', () => {
  it('calculates car emissions correctly', () => {
    expect(calculateCO2('transportation', 'car', 100)).toBe(21);
  });

  it('returns 0 for bike', () => {
    expect(calculateCO2('transportation', 'bike', 100)).toBe(0);
  });

  it('calculates electricity emissions', () => {
    expect(calculateCO2('energy', 'electricity', 100)).toBe(23.3);
  });

  it('calculates vegan food emissions', () => {
    expect(calculateCO2('food', 'vegan', 1)).toBe(1.5);
  });

  it('calculates meat-heavy food emissions', () => {
    expect(calculateCO2('food', 'meat_heavy', 1)).toBe(7.19);
  });

  it('returns 0 for unknown category', () => {
    expect(calculateCO2('invalid', 'car', 100)).toBe(0);
  });

  it('returns 0 for unknown activity', () => {
    expect(calculateCO2('transportation', 'spaceship', 100)).toBe(0);
  });

  it('handles fractional values', () => {
    expect(calculateCO2('transportation', 'car', 0.5)).toBe(0.11);
  });
});

describe('formatCO2', () => {
  it('formats kg under 1000 correctly', () => {
    expect(formatCO2(500.5)).toBe('500.5kg');
  });

  it('formats tonnes correctly', () => {
    expect(formatCO2(1500)).toBe('1.5t');
  });

  it('formats 0 correctly', () => {
    expect(formatCO2(0)).toBe('0.0kg');
  });

  it('formats small values correctly', () => {
    expect(formatCO2(1.23)).toBe('1.2kg');
  });
});

describe('getSustainabilityLabel', () => {
  it('returns Excellent for high scores', () => {
    expect(getSustainabilityLabel(90).label).toBe('Excellent');
  });

  it('returns Good for 60-79', () => {
    expect(getSustainabilityLabel(70).label).toBe('Good');
  });

  it('returns Fair for 40-59', () => {
    expect(getSustainabilityLabel(50).label).toBe('Fair');
  });

  it('returns Poor for 20-39', () => {
    expect(getSustainabilityLabel(30).label).toBe('Poor');
  });

  it('returns Critical for low scores', () => {
    expect(getSustainabilityLabel(10).label).toBe('Critical');
  });

  it('returns a color with each label', () => {
    const result = getSustainabilityLabel(80);
    expect(result.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });
});

describe('constants', () => {
  it('has color for each main category', () => {
    expect(CATEGORY_COLORS.transportation).toBeTruthy();
    expect(CATEGORY_COLORS.energy).toBeTruthy();
    expect(CATEGORY_COLORS.food).toBeTruthy();
    expect(CATEGORY_COLORS.shopping).toBeTruthy();
  });

  it('has label for each main category', () => {
    expect(CATEGORY_LABELS.transportation).toBe('Transportation');
    expect(CATEGORY_LABELS.energy).toBe('Energy');
    expect(CATEGORY_LABELS.food).toBe('Food');
    expect(CATEGORY_LABELS.shopping).toBe('Shopping');
  });
});
