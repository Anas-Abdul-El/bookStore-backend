import type { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../db/db.ts";

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  created_at: Date;
}

export type PublicUser = Omit<User, "password">;

export function findUserByEmail(email: string): Promise<User | undefined> {
  return new Promise((resolve, reject) => {
    const q = "SELECT id, name, email, password, created_at FROM users WHERE email = ? LIMIT 1";

    db.execute<(User & RowDataPacket)[]>(q, [email], (err, rows) => {
      if (err) return reject(err);
      resolve(rows[0]);
    });
  });
}

export function createUser(name: string, email: string, passwordHash: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const q = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";

    db.execute<ResultSetHeader>(q, [name, email, passwordHash], (err, result) => {
      if (err) return reject(err);
      resolve(result.insertId);
    });
  });
}
