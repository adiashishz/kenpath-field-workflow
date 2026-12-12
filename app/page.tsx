import Link from "next/link";
import { requireRole, db } from "../lib/db";
import {
  stages,
  daysOld,
  date,
  ref,
  owner,
  circleLabel,
  translator,
  type Case,
} from "../lib/domain";
import { getLang } from "../lib/lang";
import { Header } from "./shared";
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; q?: string }>;
}) {
  const role = await requireRole(),
    p = await searchParams,
    lang = await getLang(),
    t = translator(lang);
  const { rows } = await db.query<Case>(
    "SELECT * FROM cases ORDER BY received,id",
  );
  const pending = rows.filter((c) => owner[c.stage]),
    mine = pending.filter((c) => owner[c.stage] === role);
  const tabs = [
    ["mine", t("मेरे आवेदन", "My applications"), mine],
    ["all", t("सभी लंबित", "All pending"), pending],
    ["closed", t("निर्णय हो चुके", "Closed"), rows.filter((c) => !owner[c.stage])],
  ] as const;
  const active = tabs.find(([view]) => view === p.view) ?? tabs[0];
  const query = p.q?.trim().toLocaleLowerCase() ?? "";
  const list = active[2].filter((c) =>
    [c.applicant, c.circle, circleLabel(c.circle, "en"), ref(c.id)]
      .join(" ")
      .toLocaleLowerCase()
      .includes(query),
  );
  return (
    <>
      <Header role={role} />
      <main>
        <div className="heading">
          <div>
            <div className="eyebrow">
              {t("कार्यकक्ष / आय प्रमाणपत्र", "Workspace / Income certificate")}
            </div>
            <h1>{t("आवेदन पंजी", "Application register")}</h1>
          </div>
          {role === "counter" && (
            <Link className="button" href="/new">
              {t("नया आवेदन दर्ज करें", "New application")}
            </Link>
          )}
        </div>
        <div className="stats">
          {[
            [t("कुल लंबित", "Total pending"), pending.length],
            [t("मेरी जाँच के लिए", "Assigned to me"), mine.length],
            [
              t("सुधार के लिए लौटाए गए", "Returned for correction"),
              pending.filter((c) => c.stage === "returned").length,
            ],
          ].map(([s, n]) => (
            <div key={s}>
              <span>{s}</span>
              <strong>{n}</strong>
            </div>
          ))}
        </div>
        <section className="panel register">
          <div className="listhead">
            <div>
              <h2>{t("कार्य सूची", "Work queue")}</h2>
              <p>
                {t(
                  "पहले प्राप्त हुए आवेदन ऊपर दिखाए गए हैं।",
                  "Oldest applications first.",
                )}
              </p>
            </div>
            <form className="search">
              <input type="hidden" name="view" value={active[0]} />
              <input
                aria-label={t(
                  "नाम, अंचल या आवेदन क्रमांक",
                  "Name, circle or application ID",
                )}
                placeholder={t("नाम, अंचल या क्रमांक", "Name, circle or ID")}
                name="q"
                defaultValue={query}
              />
              <button className="secondary">{t("खोजें", "Search")}</button>
            </form>
          </div>
          <nav className="tabs">
            {tabs.map(([v, label, data]) => (
              <Link
                aria-current={v === active[0] ? "page" : undefined}
                href={"/?view=" + v}
                key={v}
              >
                {label} <small>{data.length}</small>
              </Link>
            ))}
          </nav>
          <div className="caseList">
            {list.map((c) => (
              <Link className="row" href={"/case/" + c.id} key={c.id}>
                <div>
                  <small>
                    {ref(c.id)} · {circleLabel(c.circle, lang)}
                  </small>
                  <b>{c.applicant}</b>
                </div>
                <span className={"pill " + c.stage}>
                  {stages[c.stage][lang]}
                </span>
                <span className="age">
                  {owner[c.stage]
                    ? t(
                        `${daysOld(c.received)} दिन से लंबित`,
                        `Pending ${daysOld(c.received)}d`,
                      )
                    : date(c.received, lang)}
                </span>
              </Link>
            ))}
            {!list.length && (
              <p className="empty">
                {query
                  ? t("खोज से कोई आवेदन नहीं मिला।", "No matching applications.")
                  : t(
                      "इस सूची में अभी कोई आवेदन नहीं है।",
                      "No applications in this list.",
                    )}
              </p>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
