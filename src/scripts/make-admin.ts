// Usage: pnpm make-admin <email>
import db from "../db/db.ts";
import { setUserRole } from "../repo/user.repo.ts";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: pnpm make-admin <email>");
  process.exit(1);
}

try {
  const updated = await setUserRole(email, "admin");
  console.log(updated ? `${email} is now an admin` : `No user found with email ${email}`);
  process.exitCode = updated ? 0 : 1;
} finally {
  db.end();
}
