import * as bookRepo from "../repo/book.repo.ts";
import * as orderRepo from "../repo/order.repo.ts";
import { findUserByEmail } from "../repo/user.repo.ts";
import { AppError } from "../utils/app-error.ts";
import type {
  CreateOrderInput,
  ListOrdersQuery,
  PlaceOrderInput,
  UpdateOrderInput,
} from "../validation/order.validation.ts";

export async function createOrder(input: CreateOrderInput) {
  const id = await orderRepo.createOrder(input);
  return (await orderRepo.findOrderById(id))!;
}

export async function listOrders({ page, limit, status, search }: ListOrdersQuery) {
  const { orders, total } = await orderRepo.findOrders(limit, (page - 1) * limit, { status, search });
  return {
    orders,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getOrder(id: number) {
  const order = await orderRepo.findOrderById(id);
  if (!order) throw new AppError(404, "Order not found");
  return order;
}

// How many copies an order holds out of stock: none once it's cancelled.
const heldCopies = (o: Pick<orderRepo.Order, "status" | "quantity">) =>
  o.status === "cancelled" ? 0 : o.quantity;

// Keeps book stock in step with the order: cancelling puts its copies back,
// un-cancelling takes them out again, and changing the quantity moves the
// difference. Orders without a book_id (entered by an admin) don't touch stock.
export async function updateOrder(id: number, changes: UpdateOrderInput) {
  const current = await getOrder(id); // 404 if it doesn't exist
  const next = {
    status: changes.status ?? current.status,
    quantity: changes.quantity ?? current.quantity,
  };
  const bookId = current.book_id;
  const delta = bookId === null ? 0 : heldCopies(next) - heldCopies(current);

  // Take copies out first, so we never promise copies that aren't there.
  if (delta > 0 && !(await bookRepo.reserveStock(bookId!, delta))) {
    const left = (await bookRepo.findBookById(bookId!))?.stock ?? 0;
    throw new AppError(409, `Not enough stock: this needs ${delta} more, but only ${left} left`);
  }

  const updated = await orderRepo.updateOrder(id, changes, current);
  if (!updated) {
    if (delta > 0) await bookRepo.releaseStock(bookId!, delta);
    throw new AppError(409, "This order was changed by someone else. Reload and try again.");
  }

  if (delta < 0) await bookRepo.releaseStock(bookId!, -delta);
  return getOrder(id);
}

export async function deleteOrder(id: number) {
  const deleted = await orderRepo.deleteOrder(id);
  if (!deleted) throw new AppError(404, "Order not found");
}

// A signed-in customer orders a book. The price is taken from the book, and
// the stock is reduced, so the client can't set either.
export async function placeOrder(email: string, { book_id, quantity }: PlaceOrderInput) {
  const customer = await findUserByEmail(email);
  if (!customer) throw new AppError(401, "Your account no longer exists");

  const book = await bookRepo.findBookById(book_id);
  if (!book) throw new AppError(404, "Book not found");

  if (!(await bookRepo.reserveStock(book_id, quantity))) {
    const left = (await bookRepo.findBookById(book_id))?.stock ?? 0;
    throw new AppError(409, left === 0 ? "This book is out of stock" : `Only ${left} left in stock`);
  }

  try {
    const id = await orderRepo.createOrder({
      book_id,
      customer_name: customer.name,
      customer_email: customer.email,
      item_name: book.title,
      quantity,
      total_price: Math.round(book.price * quantity * 100) / 100,
      status: "pending",
    });
    return (await orderRepo.findOrderById(id))!;
  } catch (err) {
    await bookRepo.releaseStock(book_id, quantity);
    throw err;
  }
}

export async function listMyOrders(email: string, { page, limit }: { page: number; limit: number }) {
  const { orders, total } = await orderRepo.findOrdersByEmail(email, limit, (page - 1) * limit);
  return {
    orders,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}
