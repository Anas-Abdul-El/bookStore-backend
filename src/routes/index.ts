import { Router } from "express";
import authRouter from "./auth.route.ts";
import bookRouter from "./book.route.ts";
import orderRouter from "./order.route.ts";

const router = Router();

router.use("/auth", authRouter);
router.use("/books", bookRouter);
router.use("/orders", orderRouter);

export default router;
