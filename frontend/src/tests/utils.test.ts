import { describe, it, expect } from 'vitest';
import { cn, formatDate, formatRelativeDate, formatNumber, getDifficultyColor, getCostImpactColor, getInitials } from '../utils/index';

describe('cn', () => {
  it('merges classes correctly', () => {
    expect(cn('a', 'b')).toBe('a b');
    expect(cn('px-2 py-2', 'px-4')).toBe('py-2 px-4');
  });

  it('handles conditional classes', () => {
    expect(cn('base', false && 'skip', 'included')).toBe('base included');
  });

  it('handles undefined/null', () => {
    expect(cn('a', undefined, null, 'b')).toBe('a b');
  });
});

describe('formatDate', () => {
  it('formats an ISO date string', () => {
    const result = formatDate('2024-01-15T00:00:00.000Z');
    expect(result).toContain('2024');
  });

  it('returns a non-empty string', () => {
    expect(formatDate(new Date().toISOString())).toBeTruthy();
  });
});

describe('formatRelativeDate', () => {
  it('returns Today for today', () => {
    expect(formatRelativeDate(new Date().toISOString())).toBe('Today');
  });

  it('returns Yesterday for yesterday', () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString();
    expect(formatRelativeDate(yesterday)).toBe('Yesterday');
  });

  it('returns days ago for recent dates', () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 86400000).toISOString();
    expect(formatRelativeDate(threeDaysAgo)).toContain('days ago');
  });
});

describe('formatNumber', () => {
  it('formats with 1 decimal by default', () => {
    expect(formatNumber(1234.56)).toContain('1,234');
  });

  it('respects custom decimal places', () => {
    expect(formatNumber(1.5678, 2)).toContain('1.57');
  });
});

describe('getDifficultyColor', () => {
  it('returns green for easy', () => {
    expect(getDifficultyColor('easy')).toContain('green');
  });

  it('returns yellow for medium', () => {
    expect(getDifficultyColor('medium')).toContain('yellow');
  });

  it('returns red for hard', () => {
    expect(getDifficultyColor('hard')).toContain('red');
  });

  it('returns muted for unknown', () => {
    expect(getDifficultyColor('unknown')).toContain('muted');
  });
});

describe('getCostImpactColor', () => {
  it('returns green for saves', () => {
    expect(getCostImpactColor('saves')).toContain('green');
  });

  it('returns red for costs', () => {
    expect(getCostImpactColor('costs')).toContain('red');
  });
});

describe('getInitials', () => {
  it('returns initials from full name', () => {
    expect(getInitials('Jane Smith')).toBe('JS');
  });

  it('returns single initial for one name', () => {
    expect(getInitials('Alice')).toBe('A');
  });

  it('handles three-word names (takes first two)', () => {
    expect(getInitials('John Paul Jones')).toBe('JP');
  });
});
