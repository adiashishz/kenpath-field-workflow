import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole, db } from "../../../lib/db";
import {
  actions,
  owner,
  roles,
  time,
  translator,
  actorLabel,
  circleLabel,
  stages,
  date,
  money,
  ref,
  type Case,
  type Event,
} from "../../../lib/domain";
import { getLang } from "../../../lib/lang";
import { incomeFlags } from "../../../lib/income";
import { Header, Fields } from "../../shared";
import { Assistant } from "../../assistant";
import { moveCase, changeRole } from "../../actions";
const errors = (t: ReturnType<typeof translator>): Record<string, string> => ({
  note: t(
    "कारण या जाँच टिप्पणी लिखें।",
    "Enter a reason or report, 3–2,000 characters.",
  ),
  stale: t(
    "आवेदन बदल चुका है। नीचे नया विवरण जाँचकर फिर प्रयास करें।",
    "This application changed. Review the latest details and try again.",
  ),
  role: t(
    "इस भूमिका में यह कार्रवाई उपलब्ध नहीं है।",
    "This action is unavailable for your role.",
  ),
  correction: t(
    "संशोधित आवेदन का विवरण पूरा करें।",
    "Complete the corrected application details.",
  ),
});
export default async function Detail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const role = await requireRole(),
    id = Number((await params).id),
    msg = await searchParams,
    lang = await getLang(),
    t = translator(lang);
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
          {t("आवेदन पंजी", "Application register")}
        </Link>
        <div className="heading">
          <div>
            <div className="eyebrow">
              {ref(id)} · {circleLabel(c.circle, lang)}
            </div>
            <h1>{c.applicant}</h1>
          </div>
          <span className={"pill " + c.stage}>{stages[c.stage][lang]}</span>
        </div>
        {msg.saved && (
          <p className="notice" role="status">
            {t("कार्रवाई दर्ज हो गई है।", "Action saved.")}
          </p>
        )}
        {msg.error && (
          <p role="alert">
            {errors(t)[msg.error] ?? t("विवरण जाँचें।", "Check the details.")}
          </p>
        )}
        <div className="columns">
          <div className="stack">
            <section className="panel">
              <h2>{t("आवेदन का विवरण", "Application details")}</h2>
              <dl>
                <div>
                  <dt>{t("वार्षिक आय", "Annual income")}</dt>
                  <dd>{money(c.income, lang)}</dd>
                </div>
                <div>
                  <dt>{t("आय का स्रोत", "Income source")}</dt>
                  <dd>{c.source}</dd>
                </div>
                <div>
                  <dt>{t("प्राप्ति की तारीख", "Date received")}</dt>
                  <dd>{date(c.received, lang)}</dd>
                </div>
              </dl>
              <h3>{t("संलग्नक विवरण", "Supporting documents")}</h3>
              <p>{c.evidence}</p>
            </section>
            {responsible && (
              <section className="panel">
                <h2>{stages[c.stage][lang]}</h2>
                {responsible === role ? (
                  <form action={moveCase}>
                    <input type="hidden" name="version" value={c.version} />
                    <input type="hidden" name="id" value={id} />
                    {c.stage === "returned" && (
                      <>
                        <p className="notice">
                          {t("वापसी का कारण:", "Reason for return:")}{" "}
                          {history.find((e) => e.stage === "returned")?.note}
                        </p>
                        <Fields c={c} />
                      </>
                    )}
                    <label>
                      {c.stage === "field"
                        ? t("स्थानीय जाँच रिपोर्ट", "Field verification report")
                        : c.stage === "returned"
                          ? t("सुधार का विवरण", "Correction details")
                          : t("कार्रवाई का कारण", "Reason for action")}
                      <textarea
                        name="note"
                        required
                        minLength={3}
                        maxLength={2000}
                        rows={3}
                        placeholder={t(
                          "देखे गए तथ्य और कार्रवाई का आधार लिखें",
                          "Describe what you checked and why",
                        )}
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
                            {label[lang]}
                          </button>
                        ),
                      )}
                    </div>
                  </form>
                ) : (
                  <>
                    <p>
                      {t("अगली कार्रवाई: ", "Next action: ")}
                      {roles[responsible][lang]}
                    </p>
                    <form action={changeRole}>
                      <input type="hidden" name="role" value={responsible} />
                      <input type="hidden" name="id" value={id} />
                      <button className="secondary">
                        {t("उस भूमिका से प्रवेश करें", "Sign in as that role")}
                      </button>
                    </form>
                  </>
                )}
              </section>
            )}
          </div>
          <div className="stack">
            {responsible && (
              <Assistant
                key={c.version + lang}
                id={id}
                version={c.version}
                stage={c.stage}
                lang={lang}
                flags={incomeFlags(c, history.toReversed()).map((f) => f[lang])}
              />
            )}
            <section className="panel">
              <h2>{t("आवेदन इतिहास", "Application history")}</h2>
              <ol className="timeline">
                {history.map((e) => (
                  <li key={e.id}>
                    <small>
                      {date(e.at, lang)} · {time(e.at, lang)}
                    </small>
                    <b>{stages[e.stage][lang]}</b>
                    <span>{actorLabel(e.actor, lang)}</span>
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
