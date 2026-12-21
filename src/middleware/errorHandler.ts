import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/app-error.ts";

export function notFound(req: Request, res: Response) {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` });
}

// Express 5 forwards rejected promises from async handlers here automatically.
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ message: err.message, errors: err.details });
    return;
  }
  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ message: "Malformed JSON body" });
    return;
  }
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
}
