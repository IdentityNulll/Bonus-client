import axios, { AxiosError } from 'axios';

/**
 * Each site keeps its own token under its own key. The two sites are separate
 * origins in production anyway, but a distinct key also means a staff token and
 * a customer token can never be mistaken for one another during development,
 * where both run on localhost.
 */
export const TOKEN_KEY: string = import.meta.env.VITE_TOKEN_KEY ?? 'bonus.token';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 20_000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);

interface ApiErrorBody {
  error?: { message?: string; code?: string; details?: { path: string; message: string }[] };
}

/** Pulls a human-readable message out of whatever the server (or network) returned. */
export function errorMessage(error: unknown, fallback = 'Nimadir xato ketdi'): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const body = error.response?.data?.error;
    // The 500 handler sends `details` as a stack-trace string outside
    // production. A string passes the length check and then throws on .map,
    // which crashed the whole error path instead of showing the message.
    if (Array.isArray(body?.details) && body.details.length) {
      return body.details.map((d) => d.message).join(', ');
    }
    if (body?.message) return body.message;
    if (error.code === 'ERR_NETWORK') return 'Server bilan aloqa yo‘q. Backend ishga tushganini tekshiring';
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
