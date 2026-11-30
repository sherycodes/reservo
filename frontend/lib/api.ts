import axios, { isAxiosError } from 'axios';
import type { ApiErrorBody } from './types';

export const api = axios.create({ baseURL: '/api' });

export function getErrorMessage(
  error: unknown,
  fallback = 'Something went wrong',
): string {
  if (isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) return 'Cannot reach the server';
    const message = error.response.data?.message;
    if (Array.isArray(message)) return message.join(', ');
    if (message) return message;
  }
  return fallback;
}
