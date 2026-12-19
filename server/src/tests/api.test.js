import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';

let mongod;
let app;

const baseProduct = {
  sku: 'TEST-SKU-001',
  name: 'Studio Monitor Headphones',
  description: 'Reference grade open-back studio headphones designed for long mixing sessions.',
  category: 'Audio',
  image: '/images/prod-headphones.jpg',
  price: 200,
  discount: 10, // finalPrice = 180
  stock: 5,
  rating: 4.8,
  numReviews: 40,
  featured: true,
};

const validShipping = {
  name: 'Jamie Lee',
  email: 'jamie@example.com',
  phone: '+1 555 019 4820',
  address: '742 Evergreen Terrace',
  city: 'Austin',
  state: 'TX',
  postalCode: '78701',
};

async function createUserAndToken({ email, password = 'Password123!', role = 'customer', name = 'Test User' }) {
  const user = await User.create({ name, email, password, role });
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return { user, token: res.body.data.token };
}

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  if (process.env.TEST_MONGODB_URI) {
    await connectDB(process.env.TEST_MONGODB_URI);
  } else {
    mongod = await MongoMemoryServer.create();
    await connectDB(mongod.getUri());
  }
  app = createApp();
});

afterAll(async () => {
  await disconnectDB();
  if (mongod) await mongod.stop();
});

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Product.deleteMany({}), Order.deleteMany({})]);
});

describe('Health endpoint', () => {
  it('returns 200 ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
  });
});

describe('Authentication API', () => {
  it('registers a customer, hashes password, and forces customer role', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Taylor Swift',
      email: 'taylor@example.com',
      password: 'SecurePassword123!',
      role: 'admin', // attempted escalation must be ignored
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.role).toBe('customer');
    expect(res.body.data.user.password).toBeUndefined();

    const stored = await User.findOne({ email: 'taylor@example.com' }).select('+password');
    expect(stored.password).not.toBe('SecurePassword123!');
    expect(stored.password.startsWith('$2')).toBe(true);
  });

  it('rejects duplicate email registration with 409', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'First User',
      email: 'dup@example.com',
      password: 'Password123!',
    });

    const dup = await request(app).post('/api/auth/register').send({
      name: 'Second User',
      email: 'DUP@example.com',
      password: 'Password123!',
    });

    expect(dup.status).toBe(409);
    expect(dup.body.success).toBe(false);
  });

  it('validates registration fields and rejects weak passwords', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: 'short',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('logs in with valid credentials and rejects invalid password', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Jordan Kim',
      email: 'jordan@example.com',
      password: 'CorrectPassword123!',
    });

    const badRes = await request(app).post('/api/auth/login').send({
      email: 'jordan@example.com',
      password: 'WrongPassword!',
    });
    expect(badRes.status).toBe(401);

    const goodRes = await request(app).post('/api/auth/login').send({
      email: 'jordan@example.com',
      password: 'CorrectPassword123!',
    });
    expect(goodRes.status).toBe(200);
    expect(goodRes.body.data.token).toBeTruthy();
  });

  it('protects /api/auth/profile and updates user profile fields', async () => {
    const unauth = await request(app).get('/api/auth/profile');
    expect(unauth.status).toBe(401);

    const { token } = await createUserAndToken({ email: 'profile@example.com' });
    const getRes = await request(app)
      .get('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.user.email).toBe('profile@example.com');

    const updateRes = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Updated Name',
        phone: '+1 555 999 0000',
        address: { city: 'Seattle', state: 'WA' },
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.user.name).toBe('Updated Name');
    expect(updateRes.body.data.user.address.city).toBe('Seattle');
  });
});

describe('Products API', () => {
  it('lists, searches, filters by category, and sorts products', async () => {
    await Product.insertMany([
      { ...baseProduct, sku: 'A-1', name: 'Alpha Headphones', category: 'Audio', price: 300, soldCount: 10 },
      { ...baseProduct, sku: 'W-1', name: 'Minimalist Desk Lamp', category: 'Workspace', price: 120, soldCount: 50 },
      { ...baseProduct, sku: 'A-2', name: 'Beta Earbuds', category: 'Audio', price: 90, soldCount: 30 },
    ]);

    const allRes = await request(app).get('/api/products');
    expect(allRes.status).toBe(200);
    expect(allRes.body.data.products).toHaveLength(3);

    const searchRes = await request(app).get('/api/products?search=Alpha');
    expect(searchRes.body.data.products).toHaveLength(1);
    expect(searchRes.body.data.products[0].sku).toBe('A-1');

    const catRes = await request(app).get('/api/products?category=Audio&sort=price_asc');
    expect(catRes.body.data.products).toHaveLength(2);
    expect(catRes.body.data.products[0].sku).toBe('A-2');
    expect(catRes.body.data.products[1].sku).toBe('A-1');
  });

  it('returns 400 for malformed product ID and 404 for nonexistent ID', async () => {
    const badId = await request(app).get('/api/products/not-a-valid-id');
    expect(badId.status).toBe(400);

    const missing = await request(app).get('/api/products/507f1f77bcf86cd799439011');
    expect(missing.status).toBe(404);
  });

  it('returns product detail with related items', async () => {
    const p1 = await Product.create({ ...baseProduct, sku: 'REL-1', name: 'Primary Audio' });
    await Product.create({ ...baseProduct, sku: 'REL-2', name: 'Related Audio' });
    await Product.create({ ...baseProduct, sku: 'REL-3', name: 'Other Category', category: 'Workspace' });

    const res = await request(app).get(`/api/products/${p1._id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.product.sku).toBe('REL-1');
    expect(res.body.data.related).toHaveLength(1);
    expect(res.body.data.related[0].sku).toBe('REL-2');
  });

  it('restricts create/update/delete product endpoints to admin users', async () => {
    const { token: customerToken } = await createUserAndToken({
      email: 'cust@example.com',
      role: 'customer',
    });
    const { token: adminToken } = await createUserAndToken({
      email: 'admin@example.com',
      role: 'admin',
    });

    const unauth = await request(app).post('/api/products').send(baseProduct);
    expect(unauth.status).toBe(401);

    const forbidden = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${customerToken}`)
      .send(baseProduct);
    expect(forbidden.status).toBe(403);

    const created = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(baseProduct);
    expect(created.status).toBe(201);
    const id = created.body.data.product.id;

    const custDel = await request(app)
      .delete(`/api/products/${id}`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(custDel.status).toBe(403);

    const updated = await request(app)
      .put(`/api/products/${id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ stock: 42 });
    expect(updated.status).toBe(200);
    expect(updated.body.data.product.stock).toBe(42);

    const deleted = await request(app)
      .delete(`/api/products/${id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleted.status).toBe(200);
  });
});

describe('Orders API', () => {
  it('computes totals from trusted DB prices and decrements stock', async () => {
    const product = await Product.create(baseProduct); // $200 with 10% off = $180, stock 5
    const { token } = await createUserAndToken({ email: 'buyer@example.com' });

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [
          {
            productId: String(product._id),
            quantity: 2,
            // Malicious client-supplied prices must be ignored by backend
            price: 0.01,
            finalPrice: 0.01,
          },
        ],
        total: 0.02,
        shippingAddress: validShipping,
        paymentMethod: 'card_mock',
      });

    expect(res.status).toBe(201);
    const order = res.body.data.order;
    expect(order.orderNumber).toMatch(/^KOVA-\d{8}-[A-F0-9]{6}$/);
    expect(order.subtotal).toBe(360); // 2 * 180
    expect(order.shippingFee).toBe(0); // free shipping >= $100
    expect(order.tax).toBe(28.8); // 8% of 360
    expect(order.total).toBe(388.8);
    expect(order.paymentStatus).toBe('simulated_paid');

    const freshProduct = await Product.findById(product._id);
    expect(freshProduct.stock).toBe(3);
    expect(freshProduct.soldCount).toBe(2);
  });

  it('rejects empty cart and invalid/out-of-stock quantities', async () => {
    const product = await Product.create({ ...baseProduct, stock: 1 });
    const { token } = await createUserAndToken({ email: 'buyer2@example.com' });

    const emptyRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ items: [], shippingAddress: validShipping, paymentMethod: 'cod' });
    expect(emptyRes.status).toBe(400);

    const overStock = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ productId: String(product._id), quantity: 3 }],
        shippingAddress: validShipping,
        paymentMethod: 'cod',
      });
    expect(overStock.status).toBe(409);

    const stillStock = await Product.findById(product._id);
    expect(stillStock.stock).toBe(1);
  });

  it('rejects unauthenticated orders and blocks reading another user order', async () => {
    const product = await Product.create(baseProduct);
    const { token: ownerToken } = await createUserAndToken({ email: 'owner@example.com' });
    const { token: otherToken } = await createUserAndToken({ email: 'other@example.com' });

    const unauth = await request(app).get('/api/orders');
    expect(unauth.status).toBe(401);

    const created = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        items: [{ productId: String(product._id), quantity: 1 }],
        shippingAddress: validShipping,
        paymentMethod: 'upi_mock',
      });
    const orderId = created.body.data.order.id;

    const spy = await request(app)
      .get(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${otherToken}`);
    expect(spy.status).toBe(403);

    const own = await request(app)
      .get(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(own.status).toBe(200);
  });
});

describe('Admin API', () => {
  it('enforces admin role and updates order statuses (restoring stock on cancel)', async () => {
    const product = await Product.create({ ...baseProduct, stock: 5 });
    const { token: customerToken } = await createUserAndToken({ email: 'regular@example.com' });
    const { token: adminToken } = await createUserAndToken({
      email: 'boss@example.com',
      role: 'admin',
    });

    const denied = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(denied.status).toBe(403);

    const placed = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ productId: String(product._id), quantity: 2 }],
        shippingAddress: validShipping,
        paymentMethod: 'card_mock',
      });
    const orderId = placed.body.data.order.id;

    const dash = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(dash.status).toBe(200);
    expect(dash.body.data.stats.totalProducts).toBe(1);
    expect(dash.body.data.stats.totalUsers).toBe(2);
    expect(dash.body.data.stats.totalOrders).toBe(1);
    expect(dash.body.data.stats.totalSales).toBeGreaterThan(0);

    const allOrders = await request(app)
      .get('/api/admin/orders')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(allOrders.status).toBe(200);
    expect(allOrders.body.data.orders).toHaveLength(1);

    const cancelled = await request(app)
      .put(`/api/admin/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'cancelled' });
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.data.order.status).toBe('cancelled');

    const restoredProduct = await Product.findById(product._id);
    expect(restoredProduct.stock).toBe(5);
  });
});
