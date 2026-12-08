import axios, { AxiosError } from 'axios';

const TOKEN_KEY = 'craftbridge_auth_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 20000,
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface ParsedApiError {
  message: string;
  code?: string;
  status?: number;
  details?: Array<{ field?: string; message: string }>;
}

export function parseApiError(error: unknown, fallback = 'Something went wrong'): ParsedApiError {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<{
      message?: string;
      code?: string;
      details?: Array<{ field?: string; message: string }>;
    }>;
    const data = axiosErr.response?.data;
    const status = axiosErr.response?.status;

    let message = data?.message;
    if (!message) {
      if (!axiosErr.response) {
        message = 'Cannot reach the CraftBridge API server. Ensure the backend is running.';
      } else if (status === 500) {
        message =
          'Server error (500): Backend API failed or is unreachable on port 5000. Run "npm run dev:backend" and verify MongoDB configuration.';
      } else if (status === 502 || status === 503 || status === 504) {
        message =
          'CraftBridge API server is temporarily unavailable. Ensure the backend server is running.';
      } else {
        message = axiosErr.message || fallback;
      }
    }

    return {
      message,
      code: data?.code,
      status,
      details: data?.details,
    };
  }
  if (error instanceof Error) {
    return { message: error.message };
  }
  return { message: fallback };
}
