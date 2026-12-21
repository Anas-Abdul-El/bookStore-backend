import * as bookRepo from "../repo/book.repo.ts";
import { AppError } from "../utils/app-error.ts";
import type {
  CreateBookInput,
  ListBooksQuery,
  UpdateBookInput,
} from "../validation/book.validation.ts";

function isDuplicateIsbn(err: unknown) {
  return (err as { code?: string }).code === "ER_DUP_ENTRY";
}

export async function createBook(input: CreateBookInput) {
  try {
    const id = await bookRepo.createBook(input);
    return (await bookRepo.findBookById(id))!;
  } catch (err) {
    if (isDuplicateIsbn(err))
      throw new AppError(409, "A book with this ISBN already exists");
    throw err;
  }
}

export async function listBooks({ page, limit, search }: ListBooksQuery) {
  const { books, total } = await bookRepo.findBooks(
    limit,
    (page - 1) * limit,
    search,
  );
  return {
    books,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getBook(id: number) {
  const book = await bookRepo.findBookById(id);
  if (!book) throw new AppError(404, "Book not found");
  return book;
}

export async function updateBook(id: number, changes: UpdateBookInput) {
  await getBook(id); // 404 if it doesn't exist

  try {
    await bookRepo.updateBook(id, changes);
  } catch (err) {
    if (isDuplicateIsbn(err))
      throw new AppError(409, "A book with this ISBN already exists");
    throw err;
  }
  return getBook(id);
}

export async function deleteBook(id: number) {
  const deleted = await bookRepo.deleteBook(id);
  if (!deleted) throw new AppError(404, "Book not found");
}
