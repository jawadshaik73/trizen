import { DocumentType, ProfileCompleteness, ProviderProfile, WorkHistoryItem } from '../types';
import { apiClient } from './client';

export interface ProviderProfilePayload {
  profile: ProviderProfile;
  completeness: ProfileCompleteness;
}

export async function getMyProfileApi(): Promise<ProviderProfilePayload> {
  const res = await apiClient.get<{ data: ProviderProfilePayload }>('/providers/me');
  return res.data.data;
}

export async function updateMyProfileApi(payload: {
  fullName?: string;
  businessName?: string;
  phone?: string;
  bio?: string;
  languages?: string[];
  hourlyRate?: number | null;
  serviceCategories?: string[];
  skills?: string[];
  experienceYears?: number;
  workHistory?: WorkHistoryItem[];
  location?: {
    addressLine?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    serviceRadiusKm?: number;
  };
}): Promise<ProviderProfilePayload> {
  const res = await apiClient.put<{ data: ProviderProfilePayload }>('/providers/me', payload);
  return res.data.data;
}

export async function uploadProfilePhotoApi(file: File): Promise<ProviderProfilePayload> {
  const formData = new FormData();
  formData.append('photo', file);
  const res = await apiClient.post<{ data: ProviderProfilePayload }>('/providers/me/photo', formData);
  return res.data.data;
}

export async function uploadDocumentApi(
  file: File,
  docType: DocumentType,
  title: string
): Promise<ProviderProfilePayload> {
  const formData = new FormData();
  formData.append('document', file);
  formData.append('docType', docType);
  if (title.trim()) {
    formData.append('title', title.trim());
  }
  const res = await apiClient.post<{ data: ProviderProfilePayload }>(
    '/providers/me/documents',
    formData
  );
  return res.data.data;
}

export async function deleteDocumentApi(docId: string): Promise<ProviderProfilePayload> {
  const res = await apiClient.delete<{ data: ProviderProfilePayload }>(
    `/providers/me/documents/${docId}`
  );
  return res.data.data;
}

export async function submitApplicationApi(): Promise<ProviderProfilePayload> {
  const res = await apiClient.post<{ data: ProviderProfilePayload }>('/providers/me/submit');
  return res.data.data;
}

export async function fetchProtectedDocumentBlob(fileUrl: string): Promise<Blob> {
  const cleanUrl = fileUrl.startsWith('/api') ? fileUrl.replace(/^\/api/, '') : fileUrl;
  const res = await apiClient.get(cleanUrl, { responseType: 'blob' });
  return res.data as Blob;
}
