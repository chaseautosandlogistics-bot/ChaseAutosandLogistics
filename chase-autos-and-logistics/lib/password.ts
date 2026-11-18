import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  if (!hash) return false;
  return bcrypt.compare(plain, hash);
}

export function isStrongPassword(password: string): boolean {
  // At least 8 chars, one letter and one number.
  return /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password);
}
