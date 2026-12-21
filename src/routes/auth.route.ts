import { Router } from "express";
import * as authController from "../controller/auth.controller.ts";
import { validateBody } from "../middleware/validate.ts";
import { loginSchema, registerSchema } from "../validation/auth.validation.ts";

const router = Router();

router.post("/register", validateBody(registerSchema), authController.register);

router.post("/login", validateBody(loginSchema), authController.login);

export default router;
