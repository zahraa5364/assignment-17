import jwt, { SignOptions } from "jsonwebtoken";
import { AppError } from "../common/utils/app_error";

const SECRET_KEY = process.env.JWT_SECRET as string;
const DEFAULT_EXPIRY = "1d";

export interface TokenPayload {
  id: string;
  role: string;
}

export const generateToken = (
  payload: TokenPayload,
  options?: SignOptions
): string => {
  if (!SECRET_KEY) throw new AppError("JWT secret is not defined", 500);

  return jwt.sign(payload, SECRET_KEY, {
    expiresIn: DEFAULT_EXPIRY,
    ...options,
  });
};

export const verifyToken = (token: string): TokenPayload => {
  if (!SECRET_KEY) throw new AppError("JWT secret is not defined", 500);

  try {
    return jwt.verify(token, SECRET_KEY) as TokenPayload;
  } catch (error) {
    throw new AppError("Invalid or expired token", 401);
  }
};
