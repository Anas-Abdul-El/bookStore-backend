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
  book_id: number | null; // null: entered by an admin, not tied to stock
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
  "id, book_id, customer_name, customer_email, item_name, quantity, total_price, status, created_at, updated_at";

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

export function createOrder(order: CreateOrderInput & { book_id?: number }): Promise<number> {
  return new Promise((resolve, reject) => {
    const q = `INSERT INTO orders (book_id, customer_name, customer_email, item_name, quantity, total_price, status)
               VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const values = [
      order.book_id ?? null,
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
      conditions.push(
        "(customer_name LIKE ? OR customer_email LIKE ? OR item_name LIKE ?)",
      );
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
        resolve({
          orders: rows.map(toOrder),
          total: Number(countRows[0]?.total ?? 0),
        });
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

// Updates the order only if its status and quantity are still `expected`
// (what the caller read before adjusting stock). Resolves false if someone
// changed or deleted it in the meantime, so stock is never adjusted twice.
export function updateOrder(
  id: number,
  changes: UpdateOrderInput,
  expected: Pick<Order, "status" | "quantity">,
): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const columns = UPDATABLE_COLUMNS.filter(
      (col) => changes[col] !== undefined,
    );
    if (columns.length === 0) return resolve(true);

    const q = `UPDATE orders SET ${columns.map((col) => `${col} = ?`).join(", ")}
               WHERE id = ? AND status = ? AND quantity = ?`;
    const values = [...columns.map((col) => changes[col]!), id, expected.status, expected.quantity];

    // mysql2 reports matched rows (FOUND_ROWS), so an update that changes
    // nothing still counts as 1.
    db.execute<ResultSetHeader>(q, values, (err, result) => {
      if (err) return reject(err);
      resolve(result.affectedRows > 0);
    });
  });
}

// Resolves true if a row was deleted, false if no order had that id.
export function deleteOrder(id: number): Promise<boolean> {
  return new Promise((resolve, reject) => {
    db.execute<ResultSetHeader>(
      "DELETE FROM orders WHERE id = ?",
      [id],
      (err, result) => {
        if (err) return reject(err);
        resolve(result.affectedRows > 0);
      },
    );
  });
}

// One customer's orders, newest first. Orders are linked to customers by email.
export function findOrdersByEmail(
  email: string,
  limit: number,
  offset: number,
): Promise<{ orders: Order[]; total: number }> {
  return new Promise((resolve, reject) => {
    // limit/offset are validated integers (see findOrders).
    const q = `SELECT ${COLUMNS} FROM orders WHERE customer_email = ? ORDER BY id DESC LIMIT ${limit} OFFSET ${offset}`;
    const countQ = "SELECT COUNT(*) AS total FROM orders WHERE customer_email = ?";

    db.execute<RowDataPacket[]>(q, [email], (err, rows) => {
      if (err) return reject(err);

      db.execute<RowDataPacket[]>(countQ, [email], (err2, countRows) => {
        if (err2) return reject(err2);
        resolve({
          orders: rows.map(toOrder),
          total: Number(countRows[0]?.total ?? 0),
        });
      });
    });
  });
}
