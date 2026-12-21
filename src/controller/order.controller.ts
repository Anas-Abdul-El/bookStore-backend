import type { Request, Response } from "express";
import { parse } from "../middleware/validate.ts";
import * as orderService from "../service/order.service.ts";
import {
  listOrdersQuerySchema,
  orderIdParamSchema,
  type CreateOrderInput,
} from "../validation/order.validation.ts";

// req.body has already been validated by validateBody(createOrderSchema).
export async function createOrder(req: Request<object, object, CreateOrderInput>, res: Response) {
  const order = await orderService.createOrder(req.body);
  res.status(201).json({ message: "Order created successfully", order });
}

export async function listOrders(req: Request, res: Response) {
  const query = parse(listOrdersQuerySchema, req.query);
  res.status(200).json(await orderService.listOrders(query));
}

export async function getOrder(req: Request, res: Response) {
  const { id } = parse(orderIdParamSchema, req.params);
  res.status(200).json({ order: await orderService.getOrder(id) });
}
