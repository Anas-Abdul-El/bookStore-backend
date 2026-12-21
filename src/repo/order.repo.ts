import type { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../db/db.ts";
import type { CreateOrderInput, OrderStatus } from "../validation/order.validation.ts";

export interface Order {
  id: number;
  customer_name: string;
  customer_email: string;
  item_name: string;
  quantity: number;
  total_price: number;
  status: OrderStatus;
  created_at: Date;
  updated_at: Date;
}

const COLUMNS =
  "id, customer_name, customer_email, item_name, quantity, total_price, status, created_at, updated_at";

// MySQL returns DECIMAL columns as strings ("37.99"), so convert total_price to a number.
function toOrder(row: RowDataPacket): Order {
  return { ...(row as Order), total_price: Number(row.total_price) };
}

export function findOrderById(id: number): Promise<Order | undefined> {
  return new Promise((resolve, reject) => {
    const q = `SELECT ${COLUMNS} FROM orders WHERE id = ? LIMIT 1`;

    db.execute<RowDataPacket[]>(q, [id], (err, rows) => {
      if (err) return reject(err);
      resolve(rows[0] ? toOrder(rows[0]) : undefined);
    });
  });
}

export function createOrder(order: CreateOrderInput): Promise<number> {
  return new Promise((resolve, reject) => {
    const q = `INSERT INTO orders (customer_name, customer_email, item_name, quantity, total_price, status)
               VALUES (?, ?, ?, ?, ?, ?)`;
    const values = [
      order.customer_name,
      order.customer_email,
      order.item_name,
      order.quantity ?? 1,
      order.total_price,
      order.status ?? "pending",
    ];

    db.execute<ResultSetHeader>(q, values, (err, result) => {
      if (err) return reject(err);
      resolve(result.insertId);
    });
  });
}
