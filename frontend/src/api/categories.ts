import { ServiceCategory } from '../types';
import { apiClient } from './client';

export async function listCategoriesApi(): Promise<ServiceCategory[]> {
  const res = await apiClient.get<{ data: ServiceCategory[] }>('/categories');
  return res.data.data;
}
