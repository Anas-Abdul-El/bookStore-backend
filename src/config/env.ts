import { z } from "zod";

// Load variables from .env (if present) into process.env.
try {
  process.loadEnvFile();
} catch {
  // No .env file: rely on variables already set in the environment.
}

const envSchema = z.object({
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  JWT_EXPIRES_IN: z.string().default("1d"),
  // Comma-separated list of frontend URLs allowed to call the API.
  CORS_ORIGINS: z
    .string()
    .default("http://localhost:5173")
    .transform((value) => value.split(",").map((o) => o.trim().replace(/\/+$/, "")).filter(Boolean))
    .pipe(z.array(z.url({ protocol: /^https?$/ })).min(1)),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment variables:", z.flattenError(parsed.error).fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
