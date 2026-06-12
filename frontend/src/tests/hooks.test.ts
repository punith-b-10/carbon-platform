import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useDebounce, useLocalStorage, usePrevious } from '../hooks/index';

describe('useDebounce', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it('returns initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('hello', 300));
    expect(result.current).toBe('hello');
  });

  it('updates after delay', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      { initialProps: { value: 'initial' } }
    );
    rerender({ value: 'updated' });
    expect(result.current).toBe('initial');
    act(() => vi.advanceTimersByTime(300));
    expect(result.current).toBe('updated');
  });

  it('does not update before delay', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      { initialProps: { value: 'a' } }
    );
    rerender({ value: 'b' });
    act(() => vi.advanceTimersByTime(200));
    expect(result.current).toBe('a');
  });
});

describe('useLocalStorage', () => {
  beforeEach(() => { localStorage.clear(); });

  it('returns initial value when key is empty', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'default'));
    expect(result.current[0]).toBe('default');
  });

  it('persists value to localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('test-key-2', 0));
    act(() => { result.current[1](42); });
    expect(result.current[0]).toBe(42);
    expect(JSON.parse(localStorage.getItem('test-key-2')!)).toBe(42);
  });

  it('accepts updater function', () => {
    const { result } = renderHook(() => useLocalStorage('test-key-3', 1));
    act(() => { result.current[1](prev => prev + 1); });
    expect(result.current[0]).toBe(2);
  });
});

describe('usePrevious', () => {
  it('returns undefined on first render', () => {
    const { result } = renderHook(({ val }) => usePrevious(val), { initialProps: { val: 'first' } });
    expect(result.current).toBeUndefined();
  });

  it('returns previous value after update', () => {
    const { result, rerender } = renderHook(
      ({ val }) => usePrevious(val),
      { initialProps: { val: 'first' } }
    );
    rerender({ val: 'second' });
    expect(result.current).toBe('first');
  });
});
