import { z } from "zod";

const currentYear = new Date().getFullYear();

// ISBN-10 or ISBN-13; hyphens and spaces are stripped before checking.
const isbn = z
  .string()
  .transform((s) => s.replace(/[\s-]/g, "").toUpperCase())
  .pipe(z.string().regex(/^(\d{9}[\dX]|\d{13})$/, "ISBN must be 10 or 13 digits"));

// No .default() on purpose: updates reuse these fields as optional, and a
// default would silently overwrite values the client didn't send.
const bookFields = {
  title: z.string().trim().min(1).max(255),
  author: z.string().trim().min(1).max(255),
  isbn: isbn.nullable(),
  genre: z.string().trim().min(1).max(100).nullable(),
  // DECIMAL(10,2): up to 8 digits before the point, 2 after.
  price: z
    .number()
    .nonnegative()
    .max(99_999_999.99)
    .refine((p) => /^-?\d+(\.\d{1,2})?$/.test(String(p)), "Price can have at most 2 decimal places"),
  stock: z.number().int().nonnegative().max(4_294_967_295),
  published_year: z.number().int().min(1000).max(currentYear).nullable(),
};

export const createBookSchema = z.object({
  title: bookFields.title,
  author: bookFields.author,
  isbn: bookFields.isbn.optional(),
  genre: bookFields.genre.optional(),
  price: bookFields.price,
  stock: bookFields.stock.optional(),
  published_year: bookFields.published_year.optional(),
});

export type CreateBookInput = z.infer<typeof createBookSchema>;

// Route params and query strings arrive as strings, so coerce them to numbers.
export const bookIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const listBooksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().min(1).max(255).optional(),
});

export type ListBooksQuery = z.infer<typeof listBooksQuerySchema>;

// Partial update: send only the fields to change (at least one).
export const updateBookSchema = z
  .object(bookFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Send at least one field to update");

export type UpdateBookInput = z.infer<typeof updateBookSchema>;
