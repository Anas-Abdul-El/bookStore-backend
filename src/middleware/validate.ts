import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../utils/app-error.ts";
import { zodErrorDetails } from "../utils/zod-errors.ts";

// Validates req.body against a zod schema and replaces it with the parsed
// (trimmed / normalized) data, so handlers only ever see valid input.
export function validateBody(schema: z.ZodType) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      throw new AppError(400, "Validation failed", zodErrorDetails(result.error));
    }
    req.body = result.data;
    next();
  };
}
