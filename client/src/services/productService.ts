import { api } from './api';
import type { ApiResponse, Product, ProductCategory } from '../types';

export interface ProductQueryParams {
  search?: string;
  category?: string;
  sort?: 'popular' | 'price_asc' | 'price_desc' | 'rating' | 'newest';
  featured?: boolean;
  inStock?: boolean;
  page?: number;
  limit?: number;
}

export interface ProductInput {
  sku: string;
  name: string;
  description: string;
  category: ProductCategory;
  image: string;
  price: number;
  discount?: number;
  stock: number;
  rating?: number;
  featured?: boolean;
}

export async function fetchProducts(params: ProductQueryParams = {}) {
  const query: Record<string, string | number> = {};
  if (params.search?.trim()) query.search = params.search.trim();
  if (params.category && params.category !== 'All') query.category = params.category;
  if (params.sort) query.sort = params.sort;
  if (params.featured) query.featured = 'true';
  if (params.inStock) query.inStock = 'true';
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;

  const { data } = await api.get<
    ApiResponse<{ products: Product[]; categories: ProductCategory[] }>
  >('/products', { params: query });

  return {
    products: data.data.products,
    categories: data.data.categories,
    meta: data.meta,
  };
}

export async function fetchProductById(id: string) {
  const { data } = await api.get<
    ApiResponse<{ product: Product; related: Product[] }>
  >(`/products/${id}`);
  return data.data;
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const { data } = await api.post<ApiResponse<{ product: Product }>>('/products', input);
  return data.data.product;
}

export async function updateProduct(
  id: string,
  input: Partial<ProductInput>
): Promise<Product> {
  const { data } = await api.put<ApiResponse<{ product: Product }>>(
    `/products/${id}`,
    input
  );
  return data.data.product;
}

export async function deleteProduct(id: string): Promise<string> {
  const { data } = await api.delete<ApiResponse<{ id: string }>>(`/products/${id}`);
  return data.data.id;
}

