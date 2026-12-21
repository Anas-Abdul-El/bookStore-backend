import type { Request, Response } from "express";
import * as authService from "../service/auth.service.ts";
import type {
  LoginInput,
  RegisterInput,
} from "../validation/auth.validation.ts";

// req.body has already been validated by validateBody(registerSchema).
export async function register(
  req: Request<object, object, RegisterInput>,
  res: Response,
) {
  const user = await authService.register(req.body);
  res.status(201).json({ message: "User registered successfully", user });
}

// req.body has already been validated by validateBody(loginSchema).
export async function login(
  req: Request<object, object, LoginInput>,
  res: Response,
) {
  const { token, user } = await authService.login(req.body);
  res.status(200).json({ message: "Logged in successfully", token, user });
}

// req.user has already been set by the authenticate middleware.
export async function logout(req: Request, res: Response) {
  await authService.logout(req.user!);
  res.status(200).json({ message: "Logged out successfully" });
}
