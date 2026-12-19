import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { calculateTotals, placeOrderFromTrustedCatalog } from '../services/orderService.js';
import { generateOrderNumber, roundMoney } from '../utils/orderNumber.js';
import { signToken, verifyToken } from '../utils/jwt.js';
import {
  registerSchema,
  createProductSchema,
  createOrderSchema,
} from '../utils/validators.js';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';

const app = createApp();

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('Order pricing & utility helpers', () => {
  it('generates unique order numbers with KOVA prefix', () => {
    const a = generateOrderNumber();
    const b = generateOrderNumber();
    expect(a).toMatch(/^KOVA-\d{8}-[A-F0-9]{6}$/);
    expect(b).toMatch(/^KOVA-\d{8}-[A-F0-9]{6}$/);
    expect(a).not.toBe(b);
  });

  it('rounds currency values accurately', () => {
    expect(roundMoney(19.999)).toBe(20);
    expect(roundMoney(0.1 + 0.2)).toBe(0.3);
  });

  it('applies free shipping threshold >= $100 and 8% tax', () => {
    const under = calculateTotals([{ lineTotal: 50 }]);
    expect(under).toEqual({ subtotal: 50, shippingFee: 9.99, tax: 4, total: 63.99 });

    const exact = calculateTotals([{ lineTotal: 100 }]);
    expect(exact).toEqual({ subtotal: 100, shippingFee: 0, tax: 8, total: 108 });

    const empty = calculateTotals([]);
    expect(empty).toEqual({ subtotal: 0, shippingFee: 0, tax: 0, total: 0 });
  });

  it('signs and verifies JWTs and rejects tampered tokens', () => {
    const userId = new mongoose.Types.ObjectId();
    const token = signToken(userId, 'customer');
    const decoded = verifyToken(token);
    expect(decoded.sub).toBe(String(userId));
    expect(decoded.role).toBe('customer');
    expect(() => verifyToken(`${token}tampered`)).toThrow();
  });
});

describe('Zod request validators', () => {
  it('rejects weak passwords and invalid emails on registration', () => {
    const bad = registerSchema.safeParse({ name: 'A', email: 'bad', password: '123' });
    expect(bad.success).toBe(false);
    expect(bad.error.issues.length).toBeGreaterThanOrEqual(3);
  });

  it('rejects negative prices and stock on product creation', () => {
    const bad = createProductSchema.safeParse({
      sku: 'SKU-1',
      name: 'Item',
      description: 'Valid long description text here',
      category: 'Audio',
      image: '/images/prod-headphones.jpg',
      price: -5,
      stock: -1,
    });
    expect(bad.success).toBe(false);
  });

  it('rejects empty cart on order creation', () => {
    const bad = createOrderSchema.safeParse({
      items: [],
      shippingAddress: {
        name: 'Alex Morgan',
        email: 'alex@example.com',
        phone: '+1 555 010 2020',
        address: '100 Main St',
        city: 'Austin',
        state: 'TX',
        postalCode: '78701',
      },
      paymentMethod: 'card_mock',
    });
    expect(bad.success).toBe(false);
    expect(bad.error.issues[0].message).toMatch(/empty/i);
  });
});

describe('Express HTTP security & error handling', () => {
  it('returns 200 on /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
  });

  it('returns structured 404 for unknown routes', async () => {
    const res = await request(app).get('/api/nonexistent-endpoint');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 on malformed JSON body', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": broken}');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 for invalid product ObjectId without crashing', async () => {
    const res = await request(app).get('/api/products/not-a-valid-id');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/invalid product id/i);
  });

  it('returns 400 on invalid registration payload', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'X',
      email: 'nope',
      password: 'short',
    });
    expect(res.status).toBe(400);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('blocks unauthenticated requests to private and admin endpoints (401)', async () => {
    const checks = [
      request(app).get('/api/auth/profile'),
      request(app).put('/api/auth/profile').send({ name: 'Hacker' }),
      request(app).get('/api/orders'),
      request(app).post('/api/orders').send({}),
      request(app).post('/api/products').send({}),
      request(app).put('/api/products/507f1f77bcf86cd799439011').send({ stock: 1 }),
      request(app).delete('/api/products/507f1f77bcf86cd799439011'),
      request(app).get('/api/admin/dashboard'),
      request(app).get('/api/admin/orders'),
      request(app).put('/api/admin/orders/507f1f77bcf86cd799439011/status').send({ status: 'shipped' }),
    ];

    const responses = await Promise.all(checks);
    for (const res of responses) {
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    }
  });

  it('rejects forged JWT tokens with 401', async () => {
    const res = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJmYWtlIn0.invalid');
    expect(res.status).toBe(401);
  });

  it('blocks non-admin customer tokens from admin & product mutation routes (403)', async () => {
    const customerId = new mongoose.Types.ObjectId();
    vi.spyOn(User, 'findById').mockResolvedValue({
      _id: customerId,
      name: 'Customer',
      email: 'cust@example.com',
      role: 'customer',
    });

    const token = signToken(customerId, 'customer');

    const dash = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${token}`);
    expect(dash.status).toBe(403);

    const createProd = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({
        sku: 'KOVA-X-1',
        name: 'Blocked Item',
        description: 'Customers must not create products.',
        category: 'Audio',
        image: '/images/prod-headphones.jpg',
        price: 50,
        stock: 5,
      });
    expect(createProd.status).toBe(403);

    const delProd = await request(app)
      .delete('/api/products/507f1f77bcf86cd799439011')
      .set('Authorization', `Bearer ${token}`);
    expect(delProd.status).toBe(403);
  });

  it('verifies trusted pricing and stock rollback inside placeOrderFromTrustedCatalog', async () => {
    const p1Id = new mongoose.Types.ObjectId();
    const p2Id = new mongoose.Types.ObjectId();
    const userId = new mongoose.Types.ObjectId();

    vi.spyOn(Product, 'find').mockResolvedValue([
      {
        _id: p1Id,
        sku: 'SKU-1',
        name: 'Headphones',
        image: '/images/prod-headphones.jpg',
        price: 200,
        discount: 10, // trusted final = 180
        stock: 5,
      },
      {
        _id: p2Id,
        sku: 'SKU-2',
        name: 'Speaker',
        image: '/images/prod-speaker.jpg',
        price: 100,
        discount: 0,
        stock: 3,
      },
    ]);

    const updateSpy = vi
      .spyOn(Product, 'findOneAndUpdate')
      .mockResolvedValueOnce({ _id: p1Id, stock: 3 })
      .mockResolvedValueOnce({ _id: p2Id, stock: 2 });

    const createSpy = vi.spyOn(Order, 'create').mockImplementation(async (doc) => ({
      ...doc,
      _id: new mongoose.Types.ObjectId(),
      id: 'mock-order-id',
    }));

    const order = await placeOrderFromTrustedCatalog({
      userId,
      items: [
        { productId: String(p1Id), quantity: 2, price: 0.01 }, // spoofed price ignored
        { productId: String(p2Id), quantity: 1, price: 0.01 },
      ],
      shippingAddress: {
        name: 'Alex',
        email: 'alex@example.com',
        phone: '555-0100',
        address: '100 Main',
        city: 'NYC',
        state: 'NY',
        postalCode: '10001',
      },
      paymentMethod: 'card_mock',
    });

    expect(updateSpy).toHaveBeenCalledTimes(2);
    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(order.subtotal).toBe(460); // (2 * 180) + 100
    expect(order.shippingFee).toBe(0);
    expect(order.tax).toBe(36.8);
    expect(order.total).toBe(496.8);

    // Verify rollback when second item fails atomic stock check
    vi.restoreAllMocks();
    vi.spyOn(Product, 'find').mockResolvedValue([
      { _id: p1Id, sku: 'SKU-1', name: 'Headphones', image: 'x', price: 200, discount: 0, stock: 5 },
      { _id: p2Id, sku: 'SKU-2', name: 'Speaker', image: 'x', price: 100, discount: 0, stock: 1 },
    ]);
    vi.spyOn(Product, 'findOneAndUpdate')
      .mockResolvedValueOnce({ _id: p1Id, stock: 3 })
      .mockResolvedValueOnce(null);
    const rollbackSpy = vi.spyOn(Product, 'findByIdAndUpdate').mockResolvedValue({});

    await expect(
      placeOrderFromTrustedCatalog({
        userId,
        items: [
          { productId: String(p1Id), quantity: 2 },
          { productId: String(p2Id), quantity: 1 },
        ],
        shippingAddress: {
          name: 'Alex',
          email: 'alex@example.com',
          phone: '555-0100',
          address: '100 Main',
          city: 'NYC',
          state: 'NY',
          postalCode: '10001',
        },
        paymentMethod: 'cod',
      })
    ).rejects.toThrow(/insufficient stock/i);

    expect(rollbackSpy).toHaveBeenCalledWith(p1Id, {
      $inc: { stock: 2, soldCount: -2 },
    });
  });
});

