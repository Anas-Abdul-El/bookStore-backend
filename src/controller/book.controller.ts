import type { Request, Response } from "express";
import { z } from "zod";
import * as bookService from "../service/book.service.ts";
import { AppError } from "../utils/app-error.ts";
import { zodErrorDetails } from "../utils/zod-errors.ts";
import {
  bookIdParamSchema,
  listBooksQuerySchema,
  type CreateBookInput,
  type UpdateBookInput,
} from "../validation/book.validation.ts";

// req.params and req.query can't be replaced in Express 5, so they are
// parsed here instead of in the validateBody middleware.
function parse<T extends z.ZodType>(schema: T, data: unknown): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new AppError(400, "Validation failed", zodErrorDetails(result.error));
  }
  return result.data;
}

// req.body has already been validated by validateBody(createBookSchema).
export async function createBook(req: Request<object, object, CreateBookInput>, res: Response) {
  const book = await bookService.createBook(req.body);
  res.status(201).json({ message: "Book created successfully", book });
}

export async function listBooks(req: Request, res: Response) {
  const query = parse(listBooksQuerySchema, req.query);
  res.status(200).json(await bookService.listBooks(query));
}

export async function getBook(req: Request, res: Response) {
  const { id } = parse(bookIdParamSchema, req.params);
  res.status(200).json({ book: await bookService.getBook(id) });
}

// req.body has already been validated by validateBody(updateBookSchema).
export async function updateBook(req: Request<Record<string, string>, object, UpdateBookInput>, res: Response) {
  const { id } = parse(bookIdParamSchema, req.params);
  const book = await bookService.updateBook(id, req.body);
  res.status(200).json({ message: "Book updated successfully", book });
}

export async function deleteBook(req: Request, res: Response) {
  const { id } = parse(bookIdParamSchema, req.params);
  await bookService.deleteBook(id);
  res.status(200).json({ message: "Book deleted successfully" });
}
