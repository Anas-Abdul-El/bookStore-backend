import { z } from "zod";

// Field errors keyed by field name, plus "_errors" for problems with the input
// as a whole (e.g. wrong type, or an object-level .refine()).
export function zodErrorDetails(error: z.ZodError) {
  const { formErrors, fieldErrors } = z.flattenError(error);
  return formErrors.length > 0
    ? { _errors: formErrors, ...fieldErrors }
    : fieldErrors;
}
