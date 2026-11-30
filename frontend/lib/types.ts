import { ReactNode } from 'react';

export interface User {
  _id: string;
  email: string;
}

export type ReservationStatus = 'pending' | 'success' | 'failed';

export interface Reservation {
  _id: string;
  startDate: string;
  endDate: string;
  userId: string;
  status: ReservationStatus;
  invoiceId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateReservationInput {
  startDate: string;
  endDate: string;
  paymentMethodId: string;
}

export interface ReservationsTableProps {
  reservations: Reservation[];
  page: number;
  totalPages: number;
}

export interface ApiErrorBody {
  message?: string | string[];
}

export interface Credentials {
  email: string;
  password: string;
}

export interface AuthFormProps {
  title: string;
  description: string;
  submitLabel: string;
  pendingLabel: string;
  passwordHint?: string;
  footer: ReactNode;
  onSubmit: (credentials: Credentials) => Promise<void>;
}
