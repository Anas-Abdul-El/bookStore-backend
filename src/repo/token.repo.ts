import type { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../db/db.ts";

// expiresAt is the token's "exp" claim (seconds since epoch).
export function revokeToken(jti: string, expiresAt: number): Promise<void> {
  return new Promise((resolve, reject) => {
    // INSERT IGNORE: logging out twice with the same token is not an error.
    const q =
      "INSERT IGNORE INTO revoked_tokens (jti, expires_at) VALUES (?, FROM_UNIXTIME(?))";

    db.execute<ResultSetHeader>(q, [jti, expiresAt], (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

export function isTokenRevoked(jti: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const q = "SELECT 1 FROM revoked_tokens WHERE jti = ? LIMIT 1";

    db.execute<RowDataPacket[]>(q, [jti], (err, rows) => {
      if (err) return reject(err);
      resolve(rows.length > 0);
    });
  });
}

// Expired tokens are rejected by jwt.verify anyway, so their rows can go.
export function deleteExpiredRevokedTokens(): Promise<void> {
  return new Promise((resolve, reject) => {
    db.execute<ResultSetHeader>(
      "DELETE FROM revoked_tokens WHERE expires_at < NOW()",
      (err) => {
        if (err) return reject(err);
        resolve();
      },
    );
  });
}
