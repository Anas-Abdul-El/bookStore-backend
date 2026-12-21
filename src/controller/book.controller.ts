import type { Request, Response } from "express";
import * as bookService from "../service/book.service.ts";
import type { CreateBookInput } from "../validation/book.validation.ts";

// req.body has already been validated by validateBody(createBookSchema).
export async function createBook(req: Request<object, object, CreateBookInput>, res: Response) {
  const book = await bookService.createBook(req.body);
  res.status(201).json({ message: "Book created successfully", book });
}
