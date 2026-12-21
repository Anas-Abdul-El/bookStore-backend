import { z } from "zod";
import { idParamSchema, money, paginationFields } from "./common.ts";

export const ORDER_STATUSES = ["pending", "paid", "shipped", "delivered", "cancelled"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

// No .default() on purpose: updates reuse these fields as optional, and a
// default would silently overwrite values the client didn't send.
const orderFields = {
  customer_name: z.string().trim().min(1).max(255),
  customer_email: z.string().trim().toLowerCase().max(255).pipe(z.email()),
  item_name: z.string().trim().min(1).max(255),
  quantity: z.number().int().min(1).max(4_294_967_295),
  total_price: money("Total price"),
  status: z.enum(ORDER_STATUSES),
};

export const createOrderSchema = z.object({
  customer_name: orderFields.customer_name,
  customer_email: orderFields.customer_email,
  item_name: orderFields.item_name,
  quantity: orderFields.quantity.optional(), // DB default: 1
  total_price: orderFields.total_price,
  status: orderFields.status.optional(), // DB default: "pending"
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const orderIdParamSchema = idParamSchema;

export const listOrdersQuerySchema = z.object({
  ...paginationFields,
  status: z.enum(ORDER_STATUSES).optional(),
  search: z.string().trim().min(1).max(255).optional(), // customer name, email or item
});

export type ListOrdersQuery = z.infer<typeof listOrdersQuerySchema>;

// Partial update: send only the fields to change (at least one).
export const updateOrderSchema = z
  .object(orderFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Send at least one field to update");

export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;

// A customer ordering a book. Name, email, item and price come from the
// server (the user's account and the book), never from the client.
export const placeOrderSchema = z.object({
  book_id: z.number().int().positive(),
  quantity: z.number().int().min(1).max(100).default(1),
});

export type PlaceOrderInput = z.infer<typeof placeOrderSchema>;

export const myOrdersQuerySchema = z.object(paginationFields);
