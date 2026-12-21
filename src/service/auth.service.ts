import { createUser, findUserByEmail, type PublicUser } from "../repo/user.repo.ts";
import { AppError } from "../utils/app-error.ts";
import { hashPassword } from "../utils/password.ts";
import type { RegisterInput } from "../validation/auth.validation.ts";

export async function register({ name, email, password }: RegisterInput): Promise<Omit<PublicUser, "created_at">> {
  if (await findUserByEmail(email)) {
    throw new AppError(409, "Email is already registered");
  }

  const passwordHash = await hashPassword(password);

  try {
    const id = await createUser(name, email, passwordHash);
    return { id, name, email };
  } catch (err) {
    // Two requests racing with the same email: the UNIQUE index catches it.
    if ((err as { code?: string }).code === "ER_DUP_ENTRY") {
      throw new AppError(409, "Email is already registered");
    }
    throw err;
  }
}
