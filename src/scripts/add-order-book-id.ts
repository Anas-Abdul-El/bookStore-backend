// Usage: pnpm migrate:order-book-id
// Adds orders.book_id (see db/schema.sql) to a database created before it existed.
// Safe to run more than once.
import type { RowDataPacket } from "mysql2";
import db from "../db/db.ts";

const run = (sql: string) => db.promise().query(sql);

try {
  const [cols] = await db
    .promise()
    .query<RowDataPacket[]>(
      "SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = 'orders' AND column_name = 'book_id'",
    );

  if (cols.length > 0) {
    console.log("orders.book_id already exists, nothing to do");
  } else {
    await run("ALTER TABLE orders ADD COLUMN book_id INT UNSIGNED DEFAULT NULL AFTER id");
    await run("ALTER TABLE orders ADD KEY idx_orders_book_id (book_id)");
    await run(
      "ALTER TABLE orders ADD CONSTRAINT fk_orders_book FOREIGN KEY (book_id) REFERENCES books (id) ON DELETE SET NULL",
    );
    console.log("Added orders.book_id");
  }
} finally {
  db.end();
}
