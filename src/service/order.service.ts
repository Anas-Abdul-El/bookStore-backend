import * as orderRepo from "../repo/order.repo.ts";
import { AppError } from "../utils/app-error.ts";
import type { CreateOrderInput, ListOrdersQuery, UpdateOrderInput } from "../validation/order.validation.ts";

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

export async function updateOrder(id: number, changes: UpdateOrderInput) {
  await getOrder(id); // 404 if it doesn't exist
  await orderRepo.updateOrder(id, changes);
  return getOrder(id);
}

export async function deleteOrder(id: number) {
  const deleted = await orderRepo.deleteOrder(id);
  if (!deleted) throw new AppError(404, "Order not found");
}
