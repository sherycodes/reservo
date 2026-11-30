import { isAxiosError } from 'axios';
import { getErrorMessage } from './api';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const PRICE_PER_NIGHT_CENTS = Number(
  process.env.NEXT_PUBLIC_PRICE_PER_NIGHT_CENTS ?? 10000,
);

export function countNights(startDate: string, endDate: string): number {
  const ms = new Date(endDate).getTime() - new Date(startDate).getTime();
  return Math.max(1, Math.ceil(ms / MS_PER_DAY));
}

export function formatMoney(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(cents / 100);
}

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatDate(date: string): string {
  return dateFormat.format(new Date(date));
}

const localDateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

export function formatLocalDate(date: string): string {
  return localDateFormat.format(new Date(date));
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function bookingErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    switch (error.response?.status) {
      case 402:
        return `Payment declined: ${getErrorMessage(error)}. The reservation was saved as failed.`;
      case 503:
        return 'The payment service is unavailable. Your reservation is saved as pending; please try again later.';
    }
  }
  return getErrorMessage(error, 'Could not create the reservation');
}
