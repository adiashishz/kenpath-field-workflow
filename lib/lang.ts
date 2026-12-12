import "server-only";
import { cookies } from "next/headers";
import type { Lang } from "./domain";
export const langCookie = "anchal_lang";
export async function getLang(): Promise<Lang> {
  return (await cookies()).get(langCookie)?.value === "en" ? "en" : "hi";
}
