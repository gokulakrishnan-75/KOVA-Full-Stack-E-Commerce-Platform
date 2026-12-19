import type { CartItem } from '../types';

export const FREE_SHIPPING_THRESHOLD = 100;
export const STANDARD_SHIPPING_FEE = 9.99;
export const TAX_RATE = 0.08;

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getDiscountedPrice(price: number, discount: number): number {
  if (!discount || discount <= 0) return roundMoney(price);
  return roundMoney(price * (1 - discount / 100));
}

export function getLineSubtotal(item: Pick<CartItem, 'finalUnitPrice' | 'quantity'>): number {
  return roundMoney(item.finalUnitPrice * item.quantity);
}

export function calculateCartTotals(items: CartItem[]) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = roundMoney(items.reduce((sum, item) => sum + getLineSubtotal(item), 0));
  const rawSubtotal = roundMoney(
    items.reduce((sum, item) => sum + roundMoney(item.unitPrice * item.quantity), 0)
  );
  const savings = roundMoney(Math.max(0, rawSubtotal - subtotal));
  const shippingFee =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const tax = roundMoney(subtotal * TAX_RATE);
  const total = roundMoney(subtotal + shippingFee + tax);
  const freeShippingRemaining = roundMoney(Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal));

  return {
    itemCount,
    subtotal,
    rawSubtotal,
    savings,
    shippingFee,
    tax,
    total,
    freeShippingRemaining,
  };
}

