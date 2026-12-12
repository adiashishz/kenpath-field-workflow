import Link from "next/link";
import { logout, setLang } from "./actions";
import { getLang } from "../lib/lang";
import {
  roles,
  translator,
  circles,
  circleLabel,
  type Role,
  type Case,
} from "../lib/domain";
export async function Header({ role }: { role?: Role }) {
  const lang = await getLang(),
    t = translator(lang);
  return (
    <header>
      <div className="bar">
        <Link className="brand" href="/">
          <span className="seal" aria-hidden="true">
            अ
          </span>
          <span>
            अंचल साथी<small>{t("सारण · बिहार", "Saran, Bihar")}</small>
          </span>
        </Link>
        <div className="account">
          {role && <span>{roles[role][lang]}</span>}
          <form action={setLang}>
            <button
              className="quiet"
              name="lang"
              value={lang === "hi" ? "en" : "hi"}
              lang={lang === "hi" ? "en" : "hi"}
            >
              {lang === "hi" ? "English" : "हिंदी"}
            </button>
          </form>
          {role && (
            <form action={logout}>
              <button className="quiet">{t("साइन आउट", "Sign out")}</button>
            </form>
          )}
        </div>
      </div>
    </header>
  );
}
export async function Fields({ c }: { c?: Case }) {
  const lang = await getLang(),
    t = translator(lang);
  return (
    <div className="fields">
      <label>
        {t("आवेदक का नाम", "Applicant name")}
        <input
          required
          maxLength={100}
          name="applicant"
          defaultValue={c?.applicant}
        />
      </label>
      <label>
        {t("अंचल", "Circle")}
        <select name="circle" required defaultValue={c?.circle ?? ""}>
          <option disabled value="">
            {t("अंचल चुनें", "Select a circle")}
          </option>
          {circles.map((x) => (
            <option key={x} value={x}>
              {circleLabel(x, lang)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t("आय का स्रोत", "Income source")}
        <input
          required
          name="source"
          maxLength={160}
          defaultValue={c?.source}
        />
      </label>
      <label>
        {t("घोषित वार्षिक आय", "Declared annual income in ₹")}
        <input
          required
          type="number"
          min="0"
          max="999999999"
          step="1"
          name="income"
          defaultValue={c?.income}
        />
      </label>
      <label className="wide">
        {t("संलग्नक और आय का विवरण", "Supporting documents and income details")}
        <textarea
          required
          maxLength={2000}
          name="evidence"
          defaultValue={c?.evidence}
          rows={3}
        />
      </label>
      <p className="wide input-hint">
        {t(
          "आप हिंदी, हिंग्लिश या अंग्रेज़ी में लिख सकते हैं।",
          "You can type in Hindi, Hinglish or English.",
        )}
      </p>
    </div>
  );
}
