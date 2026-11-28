export interface PaginatedQueryResponse<T> {
  data: T[];
  meta: {
    limit: number;
    page: number;
    total: number;
    totalPages: number;
  };
}

export interface UserDto {
  _id: string;
  email: string;
}

export interface PaymentIntentDto {
  reservationId: string;
  amount: number;
  paymentMethodId: string;
}

export interface CreateChargeResponse {
  paymentIntentId: string;
}
