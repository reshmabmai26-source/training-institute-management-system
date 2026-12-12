/** Paginated collection returned by every list endpoint of the Spring Boot API. */
export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

/** Error body produced by the backend's GlobalExceptionHandler. */
export interface ApiErrorBody {
  timestamp?: string;
  status: number;
  error?: string;
  message: string;
  path?: string;
  fieldErrors?: Record<string, string>;
}

/** Normalised error thrown by the HTTP error interceptor. */
export class AppError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly fieldErrors: Record<string, string> = {},
  ) {
    super(message);
  }
}

/** Common list query parameters. */
export interface ListQuery {
  search?: string | null;
  page?: number;
  size?: number;
  sort?: string;
  [key: string]: string | number | boolean | null | undefined;
}
