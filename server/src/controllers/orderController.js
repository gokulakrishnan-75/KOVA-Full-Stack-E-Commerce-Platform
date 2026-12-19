import mongoose from 'mongoose';
import { Order } from '../models/Order.js';
import { placeOrderFromTrustedCatalog } from '../services/orderService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod } = req.body;

  const order = await placeOrderFromTrustedCatalog({
    userId: req.user._id,
    items,
    shippingAddress,
    paymentMethod,
  });

  sendSuccess(res, {
    statusCode: 201,
    message: 'Order placed successfully.',
    data: { order },
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  sendSuccess(res, {
    data: { orders },
  });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid order ID format.', 400);
  }

  const order = await Order.findById(id).populate('user', 'name email');
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const isOwner = String(order.user._id) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new AppError('You do not have permission to view this order.', 403);
  }

  sendSuccess(res, {
    data: { order },
  });
});

