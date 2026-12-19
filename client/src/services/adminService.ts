import { api } from './api';
import type { ApiResponse, DashboardStats, Order, OrderStatus } from '../types';

export async function fetchAdminDashboard(): Promise<{
  stats: DashboardStats;
  recentOrders: Order[];
}> {
  const { data } = await api.get<
    ApiResponse<{ stats: DashboardStats; recentOrders: Order[] }>
  >('/admin/dashboard');
  return data.data;
}

export async function fetchAdminOrders(status = 'all'): Promise<Order[]> {
  const { data } = await api.get<ApiResponse<{ orders: Order[] }>>('/admin/orders', {
    params: status && status !== 'all' ? { status } : undefined,
  });
  return data.data.orders;
}

export async function updateAdminOrderStatus(
  id: string,
  status: OrderStatus
): Promise<Order> {
  const { data } = await api.put<ApiResponse<{ order: Order }>>(
    `/admin/orders/${id}/status`,
    { status }
  );
  return data.data.order;
}

