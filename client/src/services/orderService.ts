import { api } from './api';
import type { ApiResponse, Order, PaymentMethod, ShippingAddress } from '../types';

export interface CreateOrderInput {
  items: Array<{ productId: string; quantity: number }>;
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const { data } = await api.post<ApiResponse<{ order: Order }>>('/orders', input);
  return data.data.order;
}

export async function fetchMyOrders(): Promise<Order[]> {
  const { data } = await api.get<ApiResponse<{ orders: Order[] }>>('/orders');
  return data.data.orders;
}

export async function fetchOrderById(id: string): Promise<Order> {
  const { data } = await api.get<ApiResponse<{ order: Order }>>(`/orders/${id}`);
  return data.data.order;
}

