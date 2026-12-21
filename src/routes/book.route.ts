import { Router } from "express";
import * as bookController from "../controller/book.controller.ts";
import { authenticate } from "../middleware/authenticate.ts";
import { authorize } from "../middleware/authorize.ts";
import { validateBody } from "../middleware/validate.ts";
import {
  createBookSchema,
  updateBookSchema,
} from "../validation/book.validation.ts";

const router = Router();

router.get("/", bookController.listBooks);

router.get("/:id", bookController.getBook);

router.post(
  "/",
  authenticate,
  authorize("admin"),
  validateBody(createBookSchema),
  bookController.createBook,
);

router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  validateBody(updateBookSchema),
  bookController.updateBook,
);

router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  bookController.deleteBook,
);

export default router;
