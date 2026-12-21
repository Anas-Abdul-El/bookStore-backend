import { Router } from "express";
import * as orderController from "../controller/order.controller.ts";
import { authenticate } from "../middleware/authenticate.ts";
import { authorize } from "../middleware/authorize.ts";
import { validateBody } from "../middleware/validate.ts";
import { createOrderSchema } from "../validation/order.validation.ts";

const router = Router();

// Every order endpoint is admin only.
router.use(authenticate, authorize("admin"));

router.get("/", orderController.listOrders);
router.get("/:id", orderController.getOrder);
router.post("/", validateBody(createOrderSchema), orderController.createOrder);

export default router;
