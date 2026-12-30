export type ErrorCode =
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'VALIDATION_ERROR'
  | 'INVALID_TIME_RANGE'
  | 'INVALID_TIME_GRANULARITY'
  | 'OUT_OF_OPEN_HOURS'
  | 'DURATION_EXCEEDED'
  | 'ROOM_NOT_FOUND'
  | 'ROOM_NAME_DUPLICATED'
  | 'ROOM_TIME_CONFLICT'
  | 'DAILY_LIMIT_REACHED'
  | 'BOOKING_NOT_FOUND'
  | 'BOOKING_NOT_ACTIVE'
  | 'TOO_LATE_TO_CANCEL';

export interface AppError {
  code: ErrorCode;
  message: string;
  status: number;
}

const STATUS: Record<ErrorCode, number> = {
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  VALIDATION_ERROR: 400,
  INVALID_TIME_RANGE: 400,
  INVALID_TIME_GRANULARITY: 400,
  OUT_OF_OPEN_HOURS: 400,
  DURATION_EXCEEDED: 400,
  ROOM_NOT_FOUND: 404,
  ROOM_NAME_DUPLICATED: 409,
  ROOM_TIME_CONFLICT: 409,
  DAILY_LIMIT_REACHED: 409,
  BOOKING_NOT_FOUND: 404,
  BOOKING_NOT_ACTIVE: 409,
  TOO_LATE_TO_CANCEL: 409,
};

export function appError(code: ErrorCode, message: string): AppError {
  return { code, message, status: STATUS[code] };
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: AppError };

export function ok<T>(value: T): Result<T> {
  return { ok: true, value };
}

export function fail<T = never>(error: AppError): Result<T> {
  return { ok: false, error };
}
