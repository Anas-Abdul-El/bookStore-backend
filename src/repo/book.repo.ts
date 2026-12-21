import type { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../db/db.ts";
import type { CreateBookInput } from "../validation/book.validation.ts";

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

const COLUMNS = "id, title, author, isbn, genre, price, stock, published_year, created_at, updated_at";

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
