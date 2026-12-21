import { deleteExpiredRevokedTokens, revokeToken } from "../repo/token.repo.ts";
import {
  createUser,
  findUserByEmail,
  type PublicUser,
} from "../repo/user.repo.ts";
import { AppError } from "../utils/app-error.ts";
import { signToken, type VerifiedToken } from "../utils/jwt.ts";
import { hashPassword, verifyPassword } from "../utils/password.ts";
import type {
  LoginInput,
  RegisterInput,
} from "../validation/auth.validation.ts";

// Hash of a random string, compared against when the email doesn't exist so
// that "unknown email" and "wrong password" take the same time to answer.
const DUMMY_HASH = await hashPassword("dummy-password-for-timing");

export async function register({
  name,
  email,
  password,
}: RegisterInput): Promise<Omit<PublicUser, "created_at">> {
  if (await findUserByEmail(email)) {
    throw new AppError(409, "Email is already registered");
  }

  const passwordHash = await hashPassword(password);

  try {
    const id = await createUser(name, email, passwordHash);
    // New accounts are always "customer"; admins are promoted separately.
    return { id, name, email, role: "customer" };
  } catch (err) {
    // Two requests racing with the same email: the UNIQUE index catches it.
    if ((err as { code?: string }).code === "ER_DUP_ENTRY") {
      throw new AppError(409, "Email is already registered");
    }
    throw err;
  }
}

export async function login({ email, password }: LoginInput) {
  const user = await findUserByEmail(email);

  const passwordOk = await verifyPassword(
    password,
    user?.password ?? DUMMY_HASH,
  );
  if (!user || !passwordOk) {
    // Same message for both cases, so attackers can't probe which emails exist.
    throw new AppError(401, "Invalid email or password");
  }

  const token = signToken({
    sub: String(user.id),
    email: user.email,
    role: user.role,
  });
  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
}

export async function logout(token: VerifiedToken) {
  await revokeToken(token.jti, token.exp);
  // Housekeeping: drop rows for tokens that have expired on their own.
  await deleteExpiredRevokedTokens();
}
