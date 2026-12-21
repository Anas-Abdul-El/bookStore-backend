import { z } from "zod";

// Money for DECIMAL(10,2) columns: up to 8 digits before the point, 2 after.
export function money(label: string) {
  return z
    .number()
    .nonnegative()
    .max(99_999_999.99)
    .refine((n) => /^-?\d+(\.\d{1,2})?$/.test(String(n)), `${label} can have at most 2 decimal places`);
}

// Route params and query strings arrive as strings, so coerce them to numbers.
export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const paginationFields = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
};
