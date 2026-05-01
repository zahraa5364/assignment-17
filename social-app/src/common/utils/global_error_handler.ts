import { Request, Response, NextFunction } from "express";
import { AppError } from "./app_error";

export const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  console.error("Unhandled Error:", err);
  return res.status(500).json({ message: "Internal server error" });
};
