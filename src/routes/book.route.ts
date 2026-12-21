import { Router } from "express";
import * as bookController from "../controller/book.controller.ts";
import { authenticate } from "../middleware/authenticate.ts";
import { authorize } from "../middleware/authorize.ts";
import { validateBody } from "../middleware/validate.ts";
import { createBookSchema } from "../validation/book.validation.ts";

const router = Router();

router.get("/", bookController.listBooks);
router.get("/:id", bookController.getBook);
router.post("/", authenticate, authorize("admin"), validateBody(createBookSchema), bookController.createBook);

export default router;
