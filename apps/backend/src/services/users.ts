import { query } from "../db";
import { hashPassword, verifyPassword } from "../utils/auth";
import type { User } from "../types/user";

export async function createUser(email: string, password: string, name?: string) {
  const passwordHash = hashPassword(password);
  const result = await query<User>(
    "INSERT INTO users (email, password_hash, name) VALUES ($1, $2, $3) RETURNING id, email, name, created_at",
    [email.toLowerCase(), passwordHash, name ?? null]
  );
  return result.rows[0];
}

export async function findUserByEmail(email: string) {
  const result = await query<User>(
    "SELECT id, email, password_hash, name, created_at FROM users WHERE email = $1",
    [email.toLowerCase()]
  );
  return result.rows[0] ?? null;
}

export async function verifyUser(email: string, password: string) {
  const user = await findUserByEmail(email);
  if (!user) return null;
  const valid = verifyPassword(password, user.password_hash);
  if (!valid) return null;
  return user;
}
