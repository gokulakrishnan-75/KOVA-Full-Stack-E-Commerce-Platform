import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createProductSchema, updateProductSchema } from '../utils/validators.js';

const router = Router();

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', protect, requireAdmin, validate(createProductSchema), createProduct);
router.put('/:id', protect, requireAdmin, validate(updateProductSchema), updateProduct);
router.delete('/:id', protect, requireAdmin, deleteProduct);

export default router;

