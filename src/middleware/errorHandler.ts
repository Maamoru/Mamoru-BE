import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/index.js";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        message: err.message,
        ...(err.details !== undefined ? { details: err.details } : {}),
      },
    });
    return;
  }

  const message =
    err instanceof Error ? err.message : "Internal server error";

  res.status(500).json({
    error: {
      message,
    },
  });
}
