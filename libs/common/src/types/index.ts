export interface PaginatedQueryResponse<T> {
  data: T[];
  meta: {
    limit: number;
    page: number;
    total: number;
    totalPages: number;
  };
}

export interface AuthUser {
  _id: string;
  email: string;
}

export interface CreateChargePayload {
  reservationId: string;
  amount: number;
  paymentMethodId: string;
  email: string;
}

export interface CreateChargeResponse {
  paymentIntentId: string;
}

export interface NotifyEmailPayload {
  email: string;
  text: string;
}
