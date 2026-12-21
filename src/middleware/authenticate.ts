import type { NextFunction, Request, Response } from "express";
import { isTokenRevoked } from "../repo/token.repo.ts";
import { AppError } from "../utils/app-error.ts";
import { verifyToken, type VerifiedToken } from "../utils/jwt.ts";

declare global {
  namespace Express {
    interface Request {
      user?: VerifiedToken;
    }
  }
}

// Requires "Authorization: Bearer <token>". On success sets req.user.
export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];
  if (scheme !== "Bearer" || !token) {
    throw new AppError(401, "Authentication required");
  }

  let payload: VerifiedToken;
  try {
    payload = verifyToken(token);
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }

  if (await isTokenRevoked(payload.jti)) {
    throw new AppError(401, "Invalid or expired token");
  }

  req.user = payload;
  next();
}
