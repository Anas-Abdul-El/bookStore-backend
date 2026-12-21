import type { Request, Response } from "express";
import * as authService from "../service/auth.service.ts";
import type { RegisterInput } from "../validation/auth.validation.ts";

// req.body has already been validated by validateBody(registerSchema).
export async function register(
  req: Request<object, object, RegisterInput>,
  res: Response,
) {
  const user = await authService.register(req.body);
  res.status(201).json({ message: "User registered successfully", user });
}
