import { currentRole, db } from "../../../lib/db";
import { modelBrief, localBrief } from "../../../lib/assist";
import { translator, type Case, type Event } from "../../../lib/domain";
import { incomeFlags } from "../../../lib/income";
import { getLang } from "../../../lib/lang";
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
  const lang = await getLang(),
    t = translator(lang);
  const generated = await modelBrief(c, rows, lang, incomeFlags(c, rows)).catch(
    (e: Error) => {
      // Keep case details out of the log.
      console.error("AI service failed, using local assistant:", e.message);
      return null;
    },
  );
  return Response.json(
    {
      brief: generated ?? localBrief(c, rows, lang),
      mode: generated
        ? t("भाषा मॉडल", "Language model")
        : t("स्थानीय पाठ सहायक", "Local text assistant"),
      version: c.version,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
