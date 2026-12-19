import { z } from 'zod';
import { PRODUCT_CATEGORIES } from '../models/Product.js';
import { ORDER_STATUSES, PAYMENT_METHODS } from '../models/Order.js';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().toLowerCase().email('Please provide a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must not exceed 72 characters'),
  phone: z.string().trim().max(25).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please provide a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80).optional(),
  phone: z.string().trim().max(25).optional(),
  address: z
    .object({
      street: z.string().trim().max(160).optional(),
      city: z.string().trim().max(80).optional(),
      state: z.string().trim().max(80).optional(),
      postalCode: z.string().trim().max(20).optional(),
    })
    .optional(),
});

export const createProductSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(2, 'SKU must be at least 2 characters')
    .max(40)
    .transform((v) => v.toUpperCase()),
  name: z.string().trim().min(2, 'Product name is required').max(140),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  category: z.enum(PRODUCT_CATEGORIES, {
    errorMap: () => ({ message: 'Please select a valid category' }),
  }),
  image: z.string().trim().min(1, 'Product image URL or path is required'),
  price: z.coerce.number().positive('Price must be greater than 0'),
  discount: z.coerce.number().min(0).max(90).optional().default(0),
  stock: z.coerce.number().int('Stock must be a whole number').min(0, 'Stock cannot be negative'),
  rating: z.coerce.number().min(0).max(5).optional().default(4.5),
  numReviews: z.coerce.number().int().min(0).optional().default(0),
  featured: z.boolean().optional().default(false),
  specs: z.record(z.string(), z.string()).optional(),
});

export const updateProductSchema = createProductSchema.partial().refine(
  (obj) => Object.keys(obj).length > 0,
  { message: 'Provide at least one field to update' }
);

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1, 'Product ID is required'),
        quantity: z.coerce
          .number()
          .int('Quantity must be a whole number')
          .min(1, 'Quantity must be at least 1')
          .max(50, 'Maximum 50 units per item per order'),
      })
    )
    .min(1, 'Your cart is empty. Add at least one product to place an order.'),
  shippingAddress: z.object({
    name: z.string().trim().min(2, 'Full name is required').max(100),
    email: z.string().trim().toLowerCase().email('Please provide a valid email address'),
    phone: z
      .string()
      .trim()
      .min(7, 'Please provide a valid phone number')
      .max(25),
    address: z.string().trim().min(5, 'Delivery address is required').max(240),
    city: z.string().trim().min(2, 'City is required').max(80),
    state: z.string().trim().min(2, 'State is required').max(80),
    postalCode: z.string().trim().min(3, 'Postal code is required').max(20),
  }),
  paymentMethod: z.enum(PAYMENT_METHODS, {
    errorMap: () => ({ message: 'Select a valid simulated payment method' }),
  }),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES, {
    errorMap: () => ({ message: 'Invalid order status' }),
  }),
});

