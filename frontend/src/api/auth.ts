import { NotificationItem, ProfileCompleteness, ProviderProfile, UserSession } from '../types';
import { apiClient } from './client';

export interface AuthResponse {
  token: string;
  user: UserSession;
  profile: ProviderProfile | null;
  completeness: ProfileCompleteness | null;
}

export async function registerProviderApi(payload: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<AuthResponse> {
  const res = await apiClient.post<{ data: AuthResponse }>('/auth/register', payload);
  return res.data.data;
}

export async function loginApi(payload: { email: string; password: string }): Promise<AuthResponse> {
  const res = await apiClient.post<{ data: AuthResponse }>('/auth/login', payload);
  return res.data.data;
}

export async function googleLoginApi(idToken: string): Promise<AuthResponse> {
  const res = await apiClient.post<{ data: AuthResponse }>('/auth/google', { idToken });
  return res.data.data;
}

export async function getSessionApi(): Promise<Omit<AuthResponse, 'token'>> {
  const res = await apiClient.get<{ data: Omit<AuthResponse, 'token'> }>('/auth/me');
  return res.data.data;
}

export async function listNotificationsApi(): Promise<{
  items: NotificationItem[];
  unreadCount: number;
}> {
  const res = await apiClient.get<{ data: { items: NotificationItem[]; unreadCount: number } }>(
    '/notifications'
  );
  return res.data.data;
}

export async function markAllNotificationsReadApi(): Promise<void> {
  await apiClient.patch('/notifications/read-all');
}
