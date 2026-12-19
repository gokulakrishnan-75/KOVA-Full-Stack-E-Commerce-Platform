import mongoose from 'mongoose';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { roundMoney } from '../utils/orderNumber.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [totalProducts, totalUsers, totalOrders, lowStockCount, salesAgg, recentOrders, statusAgg] =
    await Promise.all([
      Product.countDocuments(),
      User.countDocuments(),
      Order.countDocuments(),
      Product.countDocuments({ stock: { $lte: 5 } }),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, totalSales: { $sum: '$total' } } },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(6).populate('user', 'name email'),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

  const totalSales = roundMoney(salesAgg[0]?.totalSales || 0);
  const ordersByStatus = Object.fromEntries(statusAgg.map((entry) => [entry._id, entry.count]));

  sendSuccess(res, {
    data: {
      stats: {
        totalProducts,
        totalUsers,
        totalOrders,
        totalSales,
        lowStockCount,
        ordersByStatus,
      },
      recentOrders,
    },
  });
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && status !== 'all') {
    filter.status = String(status);
  }

  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .populate('user', 'name email');

  sendSuccess(res, {
    data: { orders },
  });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid order ID format.', 400);
  }

  const order = await Order.findById(id);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const previousStatus = order.status;
  const nextStatus = req.body.status;

  // Restore inventory once when transitioning an active order to cancelled
  if (previousStatus !== 'cancelled' && nextStatus === 'cancelled') {
    await Promise.all(
      order.items.map((item) =>
        Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity, soldCount: -item.quantity },
        })
      )
    );
  }

  order.status = nextStatus;
  if (nextStatus === 'delivered' && order.paymentMethod === 'cod') {
    order.paymentStatus = 'simulated_paid';
  }
  await order.save();
  await order.populate('user', 'name email');

  sendSuccess(res, {
    message: `Order ${order.orderNumber} updated to "${nextStatus}".`,
    data: { order },
  });
});

