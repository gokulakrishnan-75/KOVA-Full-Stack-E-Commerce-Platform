import { api } from './api';
import type { Address, ApiResponse, User } from '../types';

export interface AuthPayload {
  token: string;
  user: User;
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<AuthPayload> {
  const { data } = await api.post<ApiResponse<AuthPayload>>('/auth/register', input);
  return data.data;
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<AuthPayload> {
  const { data } = await api.post<ApiResponse<AuthPayload>>('/auth/login', input);
  return data.data;
}

export async function fetchProfile(): Promise<User> {
  const { data } = await api.get<ApiResponse<{ user: User }>>('/auth/profile');
  return data.data.user;
}

export async function updateProfile(input: {
  name?: string;
  phone?: string;
  address?: Partial<Address>;
}): Promise<User> {
  const { data } = await api.put<ApiResponse<{ user: User }>>('/auth/profile', input);
  return data.data.user;
}

