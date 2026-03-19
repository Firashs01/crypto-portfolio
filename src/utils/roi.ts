import { Decimal } from 'decimal.js';

export function calculateROI(buyPrice: number | string, currentPrice: number | string): number {
  if (!buyPrice || Number(buyPrice) === 0) return 0;
  const bp = new Decimal(buyPrice);
  const cp = new Decimal(currentPrice);
  return cp.minus(bp).dividedBy(bp).times(100).toNumber();
}

export function calculateTotalValue(quantity: number | string, currentPrice: number | string): number {
  if (!quantity || !currentPrice) return 0;
  const q = new Decimal(quantity);
  const cp = new Decimal(currentPrice);
  return q.times(cp).toNumber();
}
