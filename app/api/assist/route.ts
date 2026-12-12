import { currentRole, db } from "../../../lib/db";
import { modelBrief, localBrief } from "../../../lib/assist";
import type { Case, Event } from "../../../lib/domain";
export async function POST(req: Request) {
  if (!(await currentRole())) return Response.json({}, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!Number.isInteger(body?.id) || body.id < 1 || body.id > 2147483647)
    return Response.json({}, { status: 400 });
  const {
    rows: [c],
  } = await db.query<Case>("SELECT * FROM cases WHERE id=$1", [body.id]);
  if (!c) return Response.json({}, { status: 404 });
  const { rows } = await db.query<Event>(
    "SELECT * FROM events WHERE case_id=$1 ORDER BY id",
    [c.id],
  );
  const generated = await modelBrief(c, rows).catch(() => null);
  return Response.json(
    {
      text: generated ?? localBrief(c, rows).join("\n"),
      mode: generated
        ? "भाषा मॉडल (Language model)"
        : "स्थानीय पाठ सहायक (Local text assistant)",
      version: c.version,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
