import "server-only";
import { Pool } from "pg";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { roles, type Role } from "./domain";
const state = globalThis as typeof globalThis & { saranDB?: Pool };
export const db = (state.saranDB ??= new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
}));
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
export async function currentRole(): Promise<Role | null> {
  const token = (await cookies()).get("anchal_session")?.value;
  if (!token) return null;
  const { rows } = await db.query(
    "SELECT role FROM sessions WHERE token=$1 AND expires>now()",
    [digest(token)],
  );
  return rows[0] && Object.hasOwn(roles, rows[0].role) ? rows[0].role : null;
}
export async function requireRole() {
  return (await currentRole()) ?? redirect("/login");
}
export async function startSession(role: Role) {
  const token = randomBytes(32).toString("hex");
  await db.query("DELETE FROM sessions WHERE expires<=now()");
  await db.query(
    "INSERT INTO sessions VALUES ($1,$2,now()+interval '8 hours')",
    [digest(token), role],
  );
  const jar = await cookies();
  jar.set("anchal_session", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.COOKIE_SECURE === "true",
    maxAge: 28800,
  });
}
export async function endSession() {
  const jar = await cookies();
  const token = jar.get("anchal_session")?.value;
  if (token)
    await db.query("DELETE FROM sessions WHERE token=$1", [digest(token)]);
  jar.delete("anchal_session");
}
