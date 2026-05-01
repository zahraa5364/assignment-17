import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../../services/token.service";
import { redisService, REDIS_PREFIXES } from "../../services/redis.service";
import { AppError } from "../../common/utils/app_error";

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}

export const authentication = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const rawToken =
      req.headers.token as string ||
      req.headers.authorization?.replace("Bearer ", "");

    if (!rawToken) {
      throw new AppError("No token provided", 401);
    }

    const redisKey = `${REDIS_PREFIXES.TOKEN}${rawToken}`;
    const exists = await redisService.exists(redisKey);

    if (!exists) {
      throw new AppError("Token is invalid or expired. Please login again.", 401);
    }

    const decoded = verifyToken(rawToken);
    req.user = decoded;

    next();
  } catch (error) {
    next(error);
  }
};

export const authorization = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError("Not authenticated", 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError("You are not authorized to access this resource", 403)
      );
    }

    next();
  };
};
