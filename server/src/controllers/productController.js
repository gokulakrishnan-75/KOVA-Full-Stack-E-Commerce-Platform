import mongoose from 'mongoose';
import { Product, PRODUCT_CATEGORIES } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    sort = 'popular',
    featured,
    inStock,
    page = '1',
    limit = '24',
  } = req.query;

  const filter = {};

  if (category && category !== 'All') {
    filter.category = String(category);
  }

  if (search && String(search).trim()) {
    const pattern = new RegExp(escapeRegex(String(search).trim()), 'i');
    filter.$or = [{ name: pattern }, { description: pattern }, { sku: pattern }, { category: pattern }];
  }

  if (featured === 'true') {
    filter.featured = true;
  }

  if (inStock === 'true') {
    filter.stock = { $gt: 0 };
  }

  let sortOption;
  switch (sort) {
    case 'price_asc':
      sortOption = { price: 1 };
      break;
    case 'price_desc':
      sortOption = { price: -1 };
      break;
    case 'rating':
      sortOption = { rating: -1, numReviews: -1 };
      break;
    case 'newest':
      sortOption = { createdAt: -1 };
      break;
    case 'popular':
    default:
      sortOption = { soldCount: -1, rating: -1, createdAt: -1 };
      break;
  }

  const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(String(limit), 10) || 24));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortOption).skip(skip).limit(limitNum),
    Product.countDocuments(filter),
  ]);

  sendSuccess(res, {
    data: {
      products,
      categories: PRODUCT_CATEGORIES,
    },
    meta: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

export const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product ID format.', 400);
  }

  const product = await Product.findById(id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const related = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
  })
    .sort({ soldCount: -1, rating: -1 })
    .limit(4);

  sendSuccess(res, {
    data: {
      product,
      related,
    },
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  sendSuccess(res, {
    statusCode: 201,
    message: 'Product created successfully.',
    data: { product },
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product ID format.', 400);
  }

  const product = await Product.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  sendSuccess(res, {
    message: 'Product updated successfully.',
    data: { product },
  });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product ID format.', 400);
  }

  const product = await Product.findByIdAndDelete(id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  sendSuccess(res, {
    message: 'Product deleted successfully.',
    data: { id: String(product._id) },
  });
});

