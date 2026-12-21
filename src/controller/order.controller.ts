import type { Request, Response } from "express";
import * as orderService from "../service/order.service.ts";
import type { CreateOrderInput } from "../validation/order.validation.ts";

// req.body has already been validated by validateBody(createOrderSchema).
export async function createOrder(req: Request<object, object, CreateOrderInput>, res: Response) {
  const order = await orderService.createOrder(req.body);
  res.status(201).json({ message: "Order created successfully", order });
}
