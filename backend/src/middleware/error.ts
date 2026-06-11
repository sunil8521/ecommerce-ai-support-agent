import type { Request, Response, NextFunction } from "express";
import ERROR_CLASS from "../error/error.js";

export const ERROR_MIDDLEWARE = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  const success = err.status ?? false;

  let response: { message: string; success: boolean; errorStack?: string };

  if (process.env.ENVIRONMENT === "development") {
    response = {
      message: message,
      success: success,
      errorStack: err.stack,
    };
  } else {
    response = {
      message: message,
      success: success,
    };
  }

  res.status(statusCode).json(response);
};