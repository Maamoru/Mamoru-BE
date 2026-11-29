import type { Response } from "express";

export class AppError extends Error {
  readonly statusCode: number;
  readonly details?: unknown;

  constructor(message: string, statusCode = 500, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function sendSingle<T>(
  res: Response,
  data: T,
  statusCode = 200,
  stats?: Record<string, unknown>,
) {
  res.status(statusCode).json({
    data,
    ...(stats ? { stats } : {}),
  });
}

export function sendList<T>(
  res: Response,
  data: T[],
  meta: Record<string, unknown>,
  stats: Record<string, unknown> = {},
  statusCode = 200,
) {
  res.status(statusCode).json({
    data,
    meta,
    stats,
  });
}
