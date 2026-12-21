import { Router } from "express";
import * as authController from "../controller/auth.controller.ts";
import { authenticate } from "../middleware/authenticate.ts";
import { validateBody } from "../middleware/validate.ts";
import { loginSchema, registerSchema } from "../validation/auth.validation.ts";

const router = Router();

router.post("/register", validateBody(registerSchema), authController.register);

router.post("/login", validateBody(loginSchema), authController.login);

router.post("/logout", authenticate, authController.logout);

export default router;
