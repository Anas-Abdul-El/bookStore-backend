import type { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../db/db.ts";
import type {
  CreateBookInput,
  UpdateBookInput,
} from "../validation/book.validation.ts";

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string | null;
  genre: string | null;
  price: number;
  stock: number;
  published_year: number | null;
  created_at: Date;
  updated_at: Date;
}

const COLUMNS =
  "id, title, author, isbn, genre, price, stock, published_year, created_at, updated_at";

// MySQL returns DECIMAL columns as strings ("37.99"), so convert price to a number.
function toBook(row: RowDataPacket): Book {
  return { ...(row as Book), price: Number(row.price) };
}

export function findBookById(id: number): Promise<Book | undefined> {
  return new Promise((resolve, reject) => {
    const q = `SELECT ${COLUMNS} FROM books WHERE id = ? LIMIT 1`;

    db.execute<RowDataPacket[]>(q, [id], (err, rows) => {
      if (err) return reject(err);
      resolve(rows[0] ? toBook(rows[0]) : undefined);
    });
  });
}

export function createBook(book: CreateBookInput): Promise<number> {
  return new Promise((resolve, reject) => {
    const q = `INSERT INTO books (title, author, isbn, genre, price, stock, published_year)
               VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const values = [
      book.title,
      book.author,
      book.isbn ?? null,
      book.genre ?? null,
      book.price,
      book.stock ?? 0,
      book.published_year ?? null,
    ];

    db.execute<ResultSetHeader>(q, values, (err, result) => {
      if (err) return reject(err);
      resolve(result.insertId);
    });
  });
}

export function findBooks(
  limit: number,
  offset: number,
  search?: string,
): Promise<{ books: Book[]; total: number }> {
  return new Promise((resolve, reject) => {
    const where = search ? "WHERE title LIKE ? OR author LIKE ?" : "";
    const params = search ? [`%${search}%`, `%${search}%`] : [];

    // limit/offset are validated integers, so they are safe to put in the SQL
    // (prepared-statement placeholders for LIMIT are unreliable in mysql2).
    const q = `SELECT ${COLUMNS} FROM books ${where} ORDER BY id LIMIT ${limit} OFFSET ${offset}`;
    const countQ = `SELECT COUNT(*) AS total FROM books ${where}`;

    db.execute<RowDataPacket[]>(q, params, (err, rows) => {
      if (err) return reject(err);

      db.execute<RowDataPacket[]>(countQ, params, (err2, countRows) => {
        if (err2) return reject(err2);
        resolve({
          books: rows.map(toBook),
          total: Number(countRows[0]?.total ?? 0),
        });
      });
    });
  });
}

// Columns a client may change. Keys come from validated input, but the
// whitelist guarantees only real column names ever reach the SQL.
const UPDATABLE_COLUMNS = [
  "title",
  "author",
  "isbn",
  "genre",
  "price",
  "stock",
  "published_year",
] as const;

export function updateBook(
  id: number,
  changes: UpdateBookInput,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const columns = UPDATABLE_COLUMNS.filter(
      (col) => changes[col] !== undefined,
    );
    if (columns.length === 0) return resolve();

    const q = `UPDATE books SET ${columns.map((col) => `${col} = ?`).join(", ")} WHERE id = ?`;
    const values = [...columns.map((col) => changes[col] ?? null), id];

    db.execute<ResultSetHeader>(q, values, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

// Resolves true if a row was deleted, false if no book had that id.
export function deleteBook(id: number): Promise<boolean> {
  return new Promise((resolve, reject) => {
    db.execute<ResultSetHeader>(
      "DELETE FROM books WHERE id = ?",
      [id],
      (err, result) => {
        if (err) return reject(err);
        resolve(result.affectedRows > 0);
      },
    );
  });
}

// Takes `quantity` copies out of stock in one atomic statement. Resolves false
// (and changes nothing) if the book doesn't exist or has fewer copies left.
export function reserveStock(id: number, quantity: number): Promise<boolean> {
  return new Promise((resolve, reject) => {
    db.execute<ResultSetHeader>(
      "UPDATE books SET stock = stock - ? WHERE id = ? AND stock >= ?",
      [quantity, id, quantity],
      (err, result) => {
        if (err) return reject(err);
        resolve(result.affectedRows > 0);
      },
    );
  });
}

// Puts copies back, e.g. when saving the order failed after reserving them.
export function releaseStock(id: number, quantity: number): Promise<void> {
  return new Promise((resolve, reject) => {
    db.execute<ResultSetHeader>(
      "UPDATE books SET stock = stock + ? WHERE id = ?",
      [quantity, id],
      (err) => {
        if (err) return reject(err);
        resolve();
      },
    );
  });
}
