import { describe, it, expect } from 'vitest';
import { calculateCartTotals, getDiscountedPrice, getLineSubtotal } from '../utils/cart';
import type { CartItem } from '../types';

const sampleItem = (overrides: Partial<CartItem> = {}): CartItem => ({
  productId: 'p1',
  sku: 'SKU-1',
  name: 'Test Headphones',
  image: '/images/prod-headphones.jpg',
  unitPrice: 100,
  discount: 10,
  finalUnitPrice: 90,
  stock: 10,
  quantity: 1,
  ...overrides,
});

describe('Cart math utilities', () => {
  it('computes discounted unit price accurately', () => {
    expect(getDiscountedPrice(299, 15)).toBe(254.15);
    expect(getDiscountedPrice(100, 0)).toBe(100);
    expect(getDiscountedPrice(89.99, 10)).toBe(80.99);
  });

  it('computes line subtotals accurately', () => {
    expect(getLineSubtotal({ finalUnitPrice: 49.95, quantity: 3 })).toBe(149.85);
  });

  it('charges standard shipping under $100 and waives shipping at/over $100', () => {
    const under = calculateCartTotals([sampleItem({ finalUnitPrice: 50, unitPrice: 50, quantity: 1 })]);
    expect(under.subtotal).toBe(50);
    expect(under.shippingFee).toBe(9.99);
    expect(under.tax).toBe(4);
    expect(under.total).toBe(63.99);
    expect(under.freeShippingRemaining).toBe(50);

    const over = calculateCartTotals([sampleItem({ finalUnitPrice: 60, unitPrice: 80, quantity: 2 })]);
    expect(over.subtotal).toBe(120);
    expect(over.rawSubtotal).toBe(160);
    expect(over.savings).toBe(40);
    expect(over.shippingFee).toBe(0);
    expect(over.tax).toBe(9.6);
    expect(over.total).toBe(129.6);
    expect(over.freeShippingRemaining).toBe(0);
  });

  it('handles an empty cart cleanly', () => {
    const empty = calculateCartTotals([]);
    expect(empty.itemCount).toBe(0);
    expect(empty.subtotal).toBe(0);
    expect(empty.shippingFee).toBe(0);
    expect(empty.tax).toBe(0);
    expect(empty.total).toBe(0);
  });
});

