import type { ResultSetHeader, RowDataPacket } from "mysql2";
import db from "../db/db.ts";
import type {
  CreateOrderInput,
  ListOrdersQuery,
  OrderStatus,
  UpdateOrderInput,
} from "../validation/order.validation.ts";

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

export function findOrders(
  limit: number,
  offset: number,
  { status, search }: Pick<ListOrdersQuery, "status" | "search">,
): Promise<{ orders: Order[]; total: number }> {
  return new Promise((resolve, reject) => {
    const conditions: string[] = [];
    const params: string[] = [];

    if (status) {
      conditions.push("status = ?");
      params.push(status);
    }
    if (search) {
      conditions.push("(customer_name LIKE ? OR customer_email LIKE ? OR item_name LIKE ?)");
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    // limit/offset are validated integers, so they are safe to put in the SQL
    // (prepared-statement placeholders for LIMIT are unreliable in mysql2).
    const q = `SELECT ${COLUMNS} FROM orders ${where} ORDER BY id DESC LIMIT ${limit} OFFSET ${offset}`;
    const countQ = `SELECT COUNT(*) AS total FROM orders ${where}`;

    db.execute<RowDataPacket[]>(q, params, (err, rows) => {
      if (err) return reject(err);

      db.execute<RowDataPacket[]>(countQ, params, (err2, countRows) => {
        if (err2) return reject(err2);
        resolve({ orders: rows.map(toOrder), total: Number(countRows[0]?.total ?? 0) });
      });
    });
  });
}

// Columns a client may change. Keys come from validated input, but the
// whitelist guarantees only real column names ever reach the SQL.
const UPDATABLE_COLUMNS = [
  "customer_name",
  "customer_email",
  "item_name",
  "quantity",
  "total_price",
  "status",
] as const;

export function updateOrder(id: number, changes: UpdateOrderInput): Promise<void> {
  return new Promise((resolve, reject) => {
    const columns = UPDATABLE_COLUMNS.filter((col) => changes[col] !== undefined);
    if (columns.length === 0) return resolve();

    const q = `UPDATE orders SET ${columns.map((col) => `${col} = ?`).join(", ")} WHERE id = ?`;
    const values = [...columns.map((col) => changes[col]!), id];

    db.execute<ResultSetHeader>(q, values, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

// Resolves true if a row was deleted, false if no order had that id.
export function deleteOrder(id: number): Promise<boolean> {
  return new Promise((resolve, reject) => {
    db.execute<ResultSetHeader>("DELETE FROM orders WHERE id = ?", [id], (err, result) => {
      if (err) return reject(err);
      resolve(result.affectedRows > 0);
    });
  });
}
