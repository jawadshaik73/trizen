import {
  AdminStats,
  ApplicationStatus,
  PaginationMeta,
  ProfileCompleteness,
  ProviderProfile,
} from '../types';
import { apiClient } from './client';

export interface ListProvidersParams {
  search?: string;
  status?: ApplicationStatus | 'all';
  category?: string;
  city?: string;
  minExperience?: number;
  sortBy?: 'newest' | 'oldest' | 'experience_desc' | 'name_asc';
  page?: number;
  limit?: number;
}

export async function getAdminStatsApi(): Promise<AdminStats> {
  const res = await apiClient.get<{ data: AdminStats }>('/admin/stats');
  return res.data.data;
}

export async function listProvidersApi(params: ListProvidersParams): Promise<{
  items: ProviderProfile[];
  meta: PaginationMeta;
}> {
  const res = await apiClient.get<{ data: ProviderProfile[]; meta: PaginationMeta }>(
    '/admin/providers',
    { params }
  );
  return {
    items: res.data.data,
    meta: res.data.meta,
  };
}

export async function getAdminProviderDetailApi(id: string): Promise<{
  profile: ProviderProfile;
  completeness: ProfileCompleteness;
}> {
  const res = await apiClient.get<{
    data: { profile: ProviderProfile; completeness: ProfileCompleteness };
  }>(`/admin/providers/${id}`);
  return res.data.data;
}

export async function reviewProviderApi(
  id: string,
  payload: { status: 'under_review' | 'approved' | 'rejected'; remarks?: string }
): Promise<{ profile: ProviderProfile; completeness: ProfileCompleteness }> {
  const res = await apiClient.patch<{
    data: { profile: ProviderProfile; completeness: ProfileCompleteness };
  }>(`/admin/providers/${id}/review`, payload);
  return res.data.data;
}
