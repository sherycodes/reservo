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
