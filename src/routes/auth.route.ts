import { Router } from "express";
import * as authController from "../controller/auth.controller.ts";
import { validateBody } from "../middleware/validate.ts";
import { registerSchema } from "../validation/auth.validation.ts";

const router = Router();

router.post("/register", validateBody(registerSchema), authController.register);

export default router;
