import type { Request, Response } from "express";
import { parse } from "../middleware/validate.ts";
import * as orderService from "../service/order.service.ts";
import {
  listOrdersQuerySchema,
  myOrdersQuerySchema,
  orderIdParamSchema,
  type CreateOrderInput,
  type PlaceOrderInput,
  type UpdateOrderInput,
} from "../validation/order.validation.ts";

// req.body has already been validated by validateBody(createOrderSchema).
export async function createOrder(
  req: Request<object, object, CreateOrderInput>,
  res: Response,
) {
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

// req.body has already been validated by validateBody(updateOrderSchema).
export async function updateOrder(
  req: Request<Record<string, string>, object, UpdateOrderInput>,
  res: Response,
) {
  const { id } = parse(orderIdParamSchema, req.params);
  const order = await orderService.updateOrder(id, req.body);
  res.status(200).json({ message: "Order updated successfully", order });
}

export async function deleteOrder(req: Request, res: Response) {
  const { id } = parse(orderIdParamSchema, req.params);
  await orderService.deleteOrder(id);
  res.status(200).json({ message: "Order deleted successfully" });
}

// Customer endpoints. authenticate() has set req.user.
export async function placeOrder(
  req: Request<object, object, PlaceOrderInput>,
  res: Response,
) {
  const order = await orderService.placeOrder(req.user!.email, req.body);
  res.status(201).json({ message: "Order placed successfully", order });
}

export async function listMyOrders(req: Request, res: Response) {
  const query = parse(myOrdersQuerySchema, req.query);
  res.status(200).json(await orderService.listMyOrders(req.user!.email, query));
}
