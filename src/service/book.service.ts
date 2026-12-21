import * as bookRepo from "../repo/book.repo.ts";
import { AppError } from "../utils/app-error.ts";
import type { CreateBookInput } from "../validation/book.validation.ts";

function isDuplicateIsbn(err: unknown) {
  return (err as { code?: string }).code === "ER_DUP_ENTRY";
}

export async function createBook(input: CreateBookInput) {
  try {
    const id = await bookRepo.createBook(input);
    return (await bookRepo.findBookById(id))!;
  } catch (err) {
    if (isDuplicateIsbn(err)) throw new AppError(409, "A book with this ISBN already exists");
    throw err;
  }
}
