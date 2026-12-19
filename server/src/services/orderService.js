import mongoose from 'mongoose';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { AppError } from '../utils/AppError.js';
import { generateOrderNumber, roundMoney } from '../utils/orderNumber.js';

export const FREE_SHIPPING_THRESHOLD = 100;
export const STANDARD_SHIPPING_FEE = 9.99;
export const TAX_RATE = 0.08;

export function calculateTotals(items) {
  const subtotal = roundMoney(items.reduce((sum, item) => sum + item.lineTotal, 0));
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : STANDARD_SHIPPING_FEE;
  const tax = roundMoney(subtotal * TAX_RATE);
  const total = roundMoney(subtotal + shippingFee + tax);
  return { subtotal, shippingFee, tax, total };
}

export async function placeOrderFromTrustedCatalog({ userId, items, shippingAddress, paymentMethod }) {
  // Combine duplicate product entries safely
  const qtyByProductId = new Map();
  for (const item of items) {
    if (!mongoose.Types.ObjectId.isValid(item.productId)) {
      throw new AppError(`Invalid product ID: ${item.productId}`, 400);
    }
    const existingQty = qtyByProductId.get(item.productId) || 0;
    qtyByProductId.set(item.productId, existingQty + item.quantity);
  }

  const productIds = Array.from(qtyByProductId.keys());
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  // Verify existence and build trusted line items
  const orderItems = [];
  for (const [productId, quantity] of qtyByProductId.entries()) {
    const product = productMap.get(productId);
    if (!product) {
      throw new AppError(`Product not found or no longer available (${productId}).`, 404);
    }
    if (product.stock < quantity) {
      throw new AppError(
        product.stock === 0
          ? `"${product.name}" is currently out of stock.`
          : `Only ${product.stock} unit(s) of "${product.name}" are available.`,
        409
      );
    }

    const finalUnitPrice = product.discount
      ? roundMoney(product.price * (1 - product.discount / 100))
      : roundMoney(product.price);
    const lineTotal = roundMoney(finalUnitPrice * quantity);

    orderItems.push({
      product: product._id,
      sku: product.sku,
      name: product.name,
      image: product.image,
      unitPrice: roundMoney(product.price),
      discount: product.discount,
      finalUnitPrice,
      quantity,
      lineTotal,
    });
  }

  // Atomically reserve stock with rollback on failure (works on standalone MongoDB too)
  const reserved = [];
  try {
    for (const item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity, soldCount: item.quantity } },
        { new: true }
      );
      if (!updated) {
        throw new AppError(
          `Insufficient stock for "${item.name}". Please review your cart and try again.`,
          409
        );
      }
      reserved.push({ productId: item.product, quantity: item.quantity });
    }

    const { subtotal, shippingFee, tax, total } = calculateTotals(orderItems);
    const paymentStatus = paymentMethod === 'cod' ? 'pending_cod' : 'simulated_paid';

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: userId,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      paymentStatus,
      subtotal,
      shippingFee,
      tax,
      total,
      status: 'pending',
    });

    return order;
  } catch (err) {
    // Roll back any decremented stock
    await Promise.all(
      reserved.map((entry) =>
        Product.findByIdAndUpdate(entry.productId, {
          $inc: { stock: entry.quantity, soldCount: -entry.quantity },
        })
      )
    );
    throw err;
  }
}

