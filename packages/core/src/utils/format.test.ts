import { describe, it, expect } from 'vitest';
import Decimal from 'break_infinity.js';
import { formatNumber } from './format.js';

describe('formatNumber - Korean', () => {
  it('formats numbers less than 만 as plain numbers', () => {
    expect(formatNumber(new Decimal(0), 'ko')).toBe('0');
    expect(formatNumber(new Decimal(999), 'ko')).toBe('999');
    expect(formatNumber(new Decimal(9999), 'ko')).toBe('9999');
  });

  it('formats 만 (1e4)', () => {
    expect(formatNumber(new Decimal(10000), 'ko')).toBe('1만');
    expect(formatNumber(new Decimal(50000), 'ko')).toBe('5만');
  });

  it('formats 억 (1e8)', () => {
    expect(formatNumber(new Decimal(1e8), 'ko')).toBe('1억');
    expect(formatNumber(new Decimal(3e8), 'ko')).toBe('3억');
  });

  it('formats 조 (1e12)', () => {
    expect(formatNumber(new Decimal(1e12), 'ko')).toBe('1조');
  });

  it('formats 경 (1e16)', () => {
    expect(formatNumber(new Decimal(1e16), 'ko')).toBe('1경');
  });

  it('formats very large numbers as scientific notation', () => {
    const result = formatNumber(new Decimal('1e20'), 'ko');
    expect(result).toMatch(/e/i);
  });

  it('formats decimal values', () => {
    expect(formatNumber(new Decimal(15000), 'ko')).toBe('1.5만');
  });
});

describe('formatNumber - English', () => {
  it('formats numbers less than K as plain numbers', () => {
    expect(formatNumber(new Decimal(0), 'en')).toBe('0');
    expect(formatNumber(new Decimal(999), 'en')).toBe('999');
  });

  it('formats K (1e3)', () => {
    expect(formatNumber(new Decimal(1000), 'en')).toBe('1K');
    expect(formatNumber(new Decimal(5000), 'en')).toBe('5K');
  });

  it('formats M (1e6)', () => {
    expect(formatNumber(new Decimal(1e6), 'en')).toBe('1M');
  });

  it('formats B (1e9)', () => {
    expect(formatNumber(new Decimal(1e9), 'en')).toBe('1B');
  });

  it('formats T (1e12)', () => {
    expect(formatNumber(new Decimal(1e12), 'en')).toBe('1T');
  });

  it('formats Qa (1e15)', () => {
    expect(formatNumber(new Decimal(1e15), 'en')).toBe('1Qa');
  });

  it('formats very large numbers as scientific notation', () => {
    const result = formatNumber(new Decimal('1e18'), 'en');
    expect(result).toMatch(/e/i);
  });

  it('formats decimal values', () => {
    expect(formatNumber(new Decimal(1500), 'en')).toBe('1.5K');
  });
});
