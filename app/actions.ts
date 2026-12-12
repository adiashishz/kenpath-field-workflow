"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { createHash, timingSafeEqual } from "node:crypto";
import { db, endSession, requireRole, startSession } from "../lib/db";
import {
  actions,
  circles,
  owner,
  roles,
  type Case,
  type Role,
  type Stage,
} from "../lib/domain";
import { langCookie } from "../lib/lang";
const value = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
export async function login(f: FormData) {
  const role = value(f, "role"),
    configured = process.env.DEMO_PASSWORD;
  const hash = (s: string) => createHash("sha256").update(s).digest();
  if (
    !configured ||
    !Object.hasOwn(roles, role) ||
    !timingSafeEqual(hash(value(f, "password")), hash(configured))
  )
    redirect("/login?error=1");
  await startSession(role as Role);
  const next = value(f, "next");
  redirect(/^\/case\/\d+$/.test(next) ? next : "/");
}
export async function setLang(f: FormData) {
  (await cookies()).set(langCookie, value(f, "lang") === "en" ? "en" : "hi", {
    path: "/",
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    maxAge: 31536000,
  });
}
export async function logout() {
  await endSession();
  redirect("/login");
}
function caseInputs(f: FormData) {
  const applicant = value(f, "applicant"),
    circle = value(f, "circle"),
    source = value(f, "source"),
    evidence = value(f, "evidence");
  const raw = value(f, "income"),
    income = Number(raw);
  if (
    !applicant ||
    applicant.length > 100 ||
    !circles.includes(circle) ||
    !source ||
    source.length > 160 ||
    !evidence ||
    evidence.length > 2000 ||
    !/^\d{1,9}$/.test(raw)
  )
    return null;
  return { applicant, circle, source, evidence, income };
}
export async function newCase(f: FormData) {
  const role = await requireRole();
  if (role !== "counter") redirect("/");
  const data = caseInputs(f);
  if (!data) redirect("/new?error=1");
  const { applicant, circle, source, evidence, income } = data;
  const { rows } = await db.query(
    `WITH c AS (INSERT INTO cases(applicant,circle,source,evidence,income,stage) VALUES($1,$2,$3,$4,$5,'intake') RETURNING id)
    INSERT INTO events(case_id,actor,stage,note) SELECT id,$6,'intake',$7 FROM c RETURNING case_id`,
    [
      applicant,
      circle,
      source,
      evidence,
      income,
      roles[role].hi,
      "आवेदन प्राप्त हुआ। " + evidence,
    ],
  );
  redirect("/case/" + rows[0].case_id);
}
export async function moveCase(f: FormData) {
  const role = await requireRole(),
    id = Number(value(f, "id")),
    version = Number(value(f, "version"));
  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) redirect("/");
  const path = "/case/" + id,
    to = value(f, "to") as Stage,
    note = value(f, "note");
  if (note.length < 3 || note.length > 2000) redirect(path + "?error=note");
  const client = await db.connect();
  let error = "";
  try {
    await client.query("BEGIN");
    const {
      rows: [c],
    } = await client.query<Case>("SELECT * FROM cases WHERE id=$1 FOR UPDATE", [
      id,
    ]);
    if (!c || version !== c.version) error = "stale";
    else if (owner[c.stage] !== role || !Object.hasOwn(actions[c.stage], to))
      error = "role";
    else {
      let detail = note;
      if (c.stage === "returned") {
        const updated = caseInputs(f);
        if (!updated) error = "correction";
        else {
          const { applicant, circle, source, evidence, income } = updated;
          await client.query(
            "UPDATE cases SET applicant=$2,circle=$3,source=$4,evidence=$5,income=$6 WHERE id=$1",
            [id, applicant, circle, source, evidence, income],
          );
          detail += `\nसंशोधित विवरण: ${applicant}, ${circle}, ${source}, ₹${income}। ${evidence}\nपूर्व विवरण: ${c.applicant}, ${c.circle}, ${c.source}, ₹${c.income}। ${c.evidence}`;
        }
      }
      if (!error) {
        await client.query(
          "UPDATE cases SET stage=$2,version=version+1 WHERE id=$1",
          [id, to],
        );
        await client.query(
          "INSERT INTO events(case_id,actor,stage,note) VALUES($1,$2,$3,$4)",
          [id, roles[role].hi, to, detail],
        );
      }
    }
    await client.query(error ? "ROLLBACK" : "COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
  revalidatePath("/");
  redirect(path + (error ? "?error=" + error : "?saved=1"));
}
export async function changeRole(f: FormData) {
  await endSession();
  const id = Number(value(f, "id")),
    role = value(f, "role");
  redirect(
    Number.isSafeInteger(id) && Object.hasOwn(roles, role)
      ? "/login?next=/case/" + id + "&role=" + role
      : "/login",
  );
}
