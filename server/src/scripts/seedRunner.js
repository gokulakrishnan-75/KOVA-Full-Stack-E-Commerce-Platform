import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { SEED_PRODUCTS } from '../utils/seedData.js';
import { env } from '../config/env.js';
import { generateOrderNumber, roundMoney } from '../utils/orderNumber.js';

export async function runSeed({ forceProducts = false } = {}) {
  // Upsert admin user
  let admin = await User.findOne({ email: env.adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'KOVA Administrator',
      email: env.adminEmail,
      password: env.adminPassword,
      role: 'admin',
      phone: '+1 555 010 9999',
    });
    console.log(`Created admin account: ${admin.email}`);
  }

  // Upsert sample customer account
  const customerEmail = 'alex@kovastore.example';
  let customer = await User.findOne({ email: customerEmail });
  if (!customer) {
    customer = await User.create({
      name: 'Alex Morgan',
      email: customerEmail,
      password: 'CustomerPassword123!',
      role: 'customer',
      phone: '+1 555 014 2288',
      address: {
        street: '420 Market Street, Suite 5B',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94105',
      },
    });
    console.log(`Created demo customer: ${customer.email}`);
  }

  // Seed products idempotently
  if (forceProducts) {
    await Product.deleteMany({});
  }

  const productCount = await Product.countDocuments();
  let seededProducts;
  if (productCount === 0) {
    seededProducts = await Product.insertMany(SEED_PRODUCTS);
    console.log(`Seeded ${seededProducts.length} products.`);
  } else {
    seededProducts = await Product.find();
    console.log(`Catalog already contains ${productCount} products (skipping insert).`);
  }

  // Seed a couple of sample orders so the Admin dashboard has realistic initial metrics
  const orderCount = await Order.countDocuments();
  if (orderCount === 0 && seededProducts.length >= 3) {
    const p1 = seededProducts[0];
    const p2 = seededProducts[2];
    const p1Final = roundMoney(p1.price * (1 - p1.discount / 100));
    const p2Final = roundMoney(p2.price * (1 - p2.discount / 100));

    const order1Sub = roundMoney(p1Final + p2Final);
    const order1Tax = roundMoney(order1Sub * 0.08);
    await Order.create({
      orderNumber: generateOrderNumber(),
      user: customer._id,
      items: [
        {
          product: p1._id,
          sku: p1.sku,
          name: p1.name,
          image: p1.image,
          unitPrice: p1.price,
          discount: p1.discount,
          finalUnitPrice: p1Final,
          quantity: 1,
          lineTotal: p1Final,
        },
        {
          product: p2._id,
          sku: p2.sku,
          name: p2.name,
          image: p2.image,
          unitPrice: p2.price,
          discount: p2.discount,
          finalUnitPrice: p2Final,
          quantity: 1,
          lineTotal: p2Final,
        },
      ],
      shippingAddress: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address.street,
        city: customer.address.city,
        state: customer.address.state,
        postalCode: customer.address.postalCode,
      },
      paymentMethod: 'card_mock',
      paymentStatus: 'simulated_paid',
      subtotal: order1Sub,
      shippingFee: 0,
      tax: order1Tax,
      total: roundMoney(order1Sub + order1Tax),
      status: 'delivered',
    });

    const p3 = seededProducts[1];
    const p3Final = roundMoney(p3.price * (1 - p3.discount / 100));
    const order2Tax = roundMoney(p3Final * 0.08);
    await Order.create({
      orderNumber: generateOrderNumber(),
      user: customer._id,
      items: [
        {
          product: p3._id,
          sku: p3.sku,
          name: p3.name,
          image: p3.image,
          unitPrice: p3.price,
          discount: p3.discount,
          finalUnitPrice: p3Final,
          quantity: 1,
          lineTotal: p3Final,
        },
      ],
      shippingAddress: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address.street,
        city: customer.address.city,
        state: customer.address.state,
        postalCode: customer.address.postalCode,
      },
      paymentMethod: 'upi_mock',
      paymentStatus: 'simulated_paid',
      subtotal: p3Final,
      shippingFee: 0,
      tax: order2Tax,
      total: roundMoney(p3Final + order2Tax),
      status: 'processing',
    });

    console.log('Seeded 2 sample customer orders.');
  }
}

