import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../utils/app-error.ts";
import { zodErrorDetails } from "../utils/zod-errors.ts";

// Parses data with a zod schema, or throws a 400 with the validation errors.
// Use it directly for req.params and req.query, which Express 5 won't let
// middleware replace.
export function parse<T extends z.ZodType>(schema: T, data: unknown): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new AppError(400, "Validation failed", zodErrorDetails(result.error));
  }
  return result.data;
}

// Validates req.body against a zod schema and replaces it with the parsed
// (trimmed / normalized) data, so handlers only ever see valid input.
export function validateBody(schema: z.ZodType) {
  return (req: Request, _res: Response, next: NextFunction) => {
    req.body = parse(schema, req.body ?? {});
    next();
  };
}
