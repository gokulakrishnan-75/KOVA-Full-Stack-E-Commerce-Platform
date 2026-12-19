import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { signToken } from '../utils/jwt.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email address already exists.', 409, [
      { field: 'email', message: 'Email is already registered' },
    ]);
  }

  // Explicitly force 'customer' role so callers cannot escalate privileges on registration
  const user = await User.create({
    name,
    email,
    password,
    phone: phone || '',
    role: 'customer',
  });

  const token = signToken(user._id, user.role);

  sendSuccess(res, {
    statusCode: 201,
    message: 'Account created successfully.',
    data: { token, user },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken(user._id, user.role);
  const safeUser = user.toJSON();

  sendSuccess(res, {
    message: 'Signed in successfully.',
    data: { token, user: safeUser },
  });
});

export const getProfile = asyncHandler(async (req, res) => {
  sendSuccess(res, { data: { user: req.user } });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.name !== undefined) updates.name = req.body.name;
  if (req.body.phone !== undefined) updates.phone = req.body.phone;
  if (req.body.address !== undefined) {
    updates.address = {
      street: req.body.address.street ?? req.user.address?.street ?? '',
      city: req.body.address.city ?? req.user.address?.city ?? '',
      state: req.body.address.state ?? req.user.address?.state ?? '',
      postalCode: req.body.address.postalCode ?? req.user.address?.postalCode ?? '',
    };
  }

  const updated = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  sendSuccess(res, {
    message: 'Profile updated successfully.',
    data: { user: updated },
  });
});

