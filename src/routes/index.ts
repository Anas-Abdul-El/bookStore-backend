import { Router } from "express";
import authRouter from "./auth.route.ts";
import bookRouter from "./book.route.ts";

const router = Router();

router.use("/auth", authRouter);
router.use("/books", bookRouter);

export default router;
