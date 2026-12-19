import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { verifyToken } from '../utils/jwt.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required. Please sign in.', 401);
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new AppError('Authentication token is missing.', 401);
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError('Invalid or expired session. Please sign in again.', 401);
  }

  if (!decoded?.sub || !mongoose.Types.ObjectId.isValid(decoded.sub)) {
    throw new AppError('Invalid authentication token payload.', 401);
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new AppError('Account associated with this token no longer exists.', 401);
  }

  req.user = user;
  next();
});

export function requireAdmin(req, _res, next) {
  if (!req.user) {
    return next(new AppError('Authentication required.', 401));
  }
  if (req.user.role !== 'admin') {
    return next(new AppError('Access denied. Administrator privileges required.', 403));
  }
  next();
}

