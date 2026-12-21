import { randomUUID } from "node:crypto";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.ts";
import { isRole, type Role } from "../types/role.ts";

export interface TokenPayload {
  sub: string; // user id
  email: string;
  role: Role;
}

// What a verified token contains: our payload plus the standard claims.
export interface VerifiedToken extends TokenPayload {
  jti: string; // unique token id, used to revoke it on logout
  iat: number;
  exp: number; // expiry, in seconds since epoch
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"] & string,
    jwtid: randomUUID(),
  });
}

// Throws if the token is invalid, expired, or missing the claims we rely on.
export function verifyToken(token: string): VerifiedToken {
  const decoded = jwt.verify(token, env.JWT_SECRET);
  if (typeof decoded === "string" || !decoded.jti || !decoded.exp || !decoded.sub || !isRole(decoded.role)) {
    throw new jwt.JsonWebTokenError("Token is missing required claims");
  }
  return decoded as VerifiedToken;
}
