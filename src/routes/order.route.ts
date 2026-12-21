import { Router } from "express";
import * as orderController from "../controller/order.controller.ts";
import { authenticate } from "../middleware/authenticate.ts";
import { authorize } from "../middleware/authorize.ts";
import { validateBody } from "../middleware/validate.ts";
import {
  createOrderSchema,
  placeOrderSchema,
  updateOrderSchema,
} from "../validation/order.validation.ts";

const router = Router();

// Any signed-in user: place an order for a book, and list their own orders.
// These come before the admin-only routes below (and "/mine" before "/:id").
router.post(
  "/place",
  authenticate,
  validateBody(placeOrderSchema),
  orderController.placeOrder,
);
router.get("/mine", authenticate, orderController.listMyOrders);

// Every other order endpoint is admin only.
router.use(authenticate, authorize("admin"));

router.get("/", orderController.listOrders);

router.get("/:id", orderController.getOrder);

router.post("/", validateBody(createOrderSchema), orderController.createOrder);

router.patch(
  "/:id",
  validateBody(updateOrderSchema),
  orderController.updateOrder,
);
router.delete("/:id", orderController.deleteOrder);

export default router;
