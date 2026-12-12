import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole, db } from "../../../lib/db";
import {
  actions,
  owner,
  roles,
  stages,
  date,
  money,
  ref,
  type Case,
  type Event,
} from "../../../lib/domain";
import { Header, Fields } from "../../shared";
import { Assistant } from "../../assistant";
import { moveCase, changeRole } from "../../actions";
const errors: Record<string, string> = {
  note: "कारण या जाँच टिप्पणी लिखें (3 से 2000 अक्षर)।",
  stale: "आवेदन बदल चुका है। नीचे नया विवरण जाँचकर फिर प्रयास करें।",
  role: "इस भूमिका में यह कार्रवाई उपलब्ध नहीं है।",
  correction: "संशोधित आवेदन का विवरण पूरा करें।",
};
export default async function Detail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const role = await requireRole(),
    id = Number((await params).id),
    msg = await searchParams;
  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) notFound();
  const {
    rows: [c],
  } = await db.query<Case>("SELECT * FROM cases WHERE id=$1", [id]);
  if (!c) notFound();
  const { rows: history } = await db.query<Event>(
    "SELECT * FROM events WHERE case_id=$1 ORDER BY id DESC",
    [id],
  );
  const responsible = owner[c.stage];
  return (
    <>
      <Header role={role} />
      <main>
        <Link className="back" href="/">
          आवेदन पंजी
        </Link>
        <div className="heading">
          <div>
            <div className="eyebrow">
              {ref(id)} · {c.circle} अंचल
            </div>
            <h1>{c.applicant}</h1>
          </div>
          <span className={"pill " + c.stage}>{stages[c.stage]}</span>
        </div>
        {msg.saved && (
          <p className="notice" role="status">
            कार्रवाई दर्ज हो गई है।
          </p>
        )}
        {msg.error && <p role="alert">{errors[msg.error] ?? "विवरण जाँचें।"}</p>}
        <div className="columns">
          <div className="stack">
            <section className="panel">
              <h2>आवेदन का विवरण</h2>
              <dl>
                <div>
                  <dt>वार्षिक आय</dt>
                  <dd>{money(c.income)}</dd>
                </div>
                <div>
                  <dt>आय का स्रोत</dt>
                  <dd>{c.source}</dd>
                </div>
                <div>
                  <dt>प्राप्ति की तारीख</dt>
                  <dd>{date(c.received)}</dd>
                </div>
              </dl>
              <h3>संलग्नक विवरण</h3>
              <p>{c.evidence}</p>
            </section>
            {responsible && (
              <section className="panel">
                <h2>{stages[c.stage]}</h2>
                {responsible === role ? (
                  <form action={moveCase}>
                    <input type="hidden" name="version" value={c.version} />
                    <input type="hidden" name="id" value={id} />
                    {c.stage === "returned" && (
                      <>
                        <p className="notice">
                          वापसी का कारण:{" "}
                          {history.find((e) => e.stage === "returned")?.note}
                        </p>
                        <Fields c={c} />
                      </>
                    )}
                    <label>
                      {c.stage === "field"
                        ? "स्थानीय जाँच रिपोर्ट"
                        : c.stage === "returned"
                          ? "सुधार का विवरण"
                          : "कार्रवाई का कारण"}
                      <textarea
                        name="note"
                        required
                        minLength={3}
                        maxLength={2000}
                        rows={3}
                        placeholder="देखे गए तथ्य और कार्रवाई का आधार लिखें"
                      />
                    </label>
                    <div className="buttons">
                      {Object.entries(actions[c.stage]).map(
                        ([to, label], i) => (
                          <button
                            name="to"
                            value={to}
                            className={i ? "secondary" : ""}
                            key={to}
                          >
                            {label}
                          </button>
                        ),
                      )}
                    </div>
                  </form>
                ) : (
                  <>
                    <p>अगली कार्रवाई {roles[responsible]} के पास है।</p>
                    <form action={changeRole}>
                      <input type="hidden" name="role" value={responsible} />
                      <input type="hidden" name="id" value={id} />
                      <button className="secondary">उस भूमिका से प्रवेश करें</button>
                    </form>
                  </>
                )}
              </section>
            )}
          </div>
          <div className="stack">
            {responsible && (
              <Assistant key={c.version} id={id} version={c.version} />
            )}
            <section className="panel">
              <h2>आवेदन इतिहास</h2>
              <ol className="timeline">
                {history.map((e) => (
                  <li key={e.id}>
                    <small>
                      {date(e.at)} ·{" "}
                      {e.at.toLocaleTimeString("hi-IN", {
                        timeZone: "Asia/Kolkata",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </small>
                    <b>{stages[e.stage]}</b>
                    <span>{e.actor}</span>
                    <p>{e.note}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </main>
    </>
  );
}
