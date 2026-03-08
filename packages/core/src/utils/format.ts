import Decimal from 'break_infinity.js';

const KO_UNITS = [
  { threshold: new Decimal('1e16'), suffix: '경' },
  { threshold: new Decimal('1e12'), suffix: '조' },
  { threshold: new Decimal('1e8'), suffix: '억' },
  { threshold: new Decimal('1e4'), suffix: '만' },
];

const EN_UNITS = [
  { threshold: new Decimal('1e15'), suffix: 'Qa' },
  { threshold: new Decimal('1e12'), suffix: 'T' },
  { threshold: new Decimal('1e9'), suffix: 'B' },
  { threshold: new Decimal('1e6'), suffix: 'M' },
  { threshold: new Decimal('1e3'), suffix: 'K' },
];

function formatWithUnits(
  value: Decimal,
  units: { threshold: Decimal; suffix: string }[],
  largeThreshold: Decimal,
): string {
  if (value.gte(largeThreshold)) {
    return value.toExponential(2);
  }

  for (const { threshold, suffix } of units) {
    if (value.gte(threshold)) {
      const divided = value.div(threshold);
      const rounded = Math.floor(divided.toNumber() * 100) / 100;
      const formatted = rounded % 1 === 0 ? rounded.toFixed(0) : rounded.toFixed(2).replace(/\.?0+$/, '');
      return `${formatted}${suffix}`;
    }
  }

  const num = value.toNumber();
  return Number.isInteger(num) ? num.toString() : num.toFixed(2).replace(/\.?0+$/, '');
}

export function formatNumber(value: Decimal, lang: 'ko' | 'en' = 'ko'): string {
  if (value.lt(0)) {
    return `-${formatNumber(value.neg(), lang)}`;
  }

  if (lang === 'ko') {
    return formatWithUnits(value, KO_UNITS, new Decimal('1e20'));
  } else {
    return formatWithUnits(value, EN_UNITS, new Decimal('1e18'));
  }
}
