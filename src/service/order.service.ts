import * as orderRepo from "../repo/order.repo.ts";
import type { CreateOrderInput } from "../validation/order.validation.ts";

export async function createOrder(input: CreateOrderInput) {
  const id = await orderRepo.createOrder(input);
  return (await orderRepo.findOrderById(id))!;
}
