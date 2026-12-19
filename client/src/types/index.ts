export type UserRole = 'customer' | 'admin';

export interface Address {
  street: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  address?: Address;
  createdAt?: string;
}

export type ProductCategory =
  | 'Electronics'
  | 'Audio'
  | 'Workspace'
  | 'Accessories'
  | 'Home & Living';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Electronics',
  'Audio',
  'Workspace',
  'Accessories',
  'Home & Living',
];

export interface Product {
  id: string;
  _id?: string;
  sku: string;
  name: string;
  description: string;
  category: ProductCategory;
  image: string;
  price: number;
  discount: number;
  finalPrice: number;
  stock: number;
  inStock: boolean;
  rating: number;
  numReviews: number;
  soldCount: number;
  featured: boolean;
  specs?: Record<string, string>;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  productId: string;
  sku: string;
  name: string;
  image: string;
  unitPrice: number;
  discount: number;
  finalUnitPrice: number;
  stock: number;
  quantity: number;
}

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'card_mock' | 'upi_mock' | 'cod';

export interface OrderItem {
  product: string;
  sku: string;
  name: string;
  image: string;
  unitPrice: number;
  discount: number;
  finalUnitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface ShippingAddress {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  user: string | { _id?: string; id?: string; name: string; email: string };
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  paymentStatus: 'simulated_paid' | 'pending_cod';
  subtotal: number;
  shippingFee: number;
  tax: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalProducts: number;
  totalUsers: number;
  totalOrders: number;
  totalSales: number;
  lowStockCount: number;
  ordersByStatus: Record<string, number>;
}

export interface ApiErrorItem {
  field: string;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  errors?: ApiErrorItem[];
}

