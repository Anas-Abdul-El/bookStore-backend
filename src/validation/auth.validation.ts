import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().max(255).pipe(z.email()),
  // bcrypt only uses the first 72 bytes of a password, so reject anything longer.
  password: z
    .string()
    .min(8)
    .refine(
      (p) => Buffer.byteLength(p, "utf8") <= 72,
      "Password must be at most 72 bytes",
    ),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;
