import { redirect } from "next/navigation";
import { currentRole } from "../../lib/db";
import { roles, translator } from "../../lib/domain";
import { getLang } from "../../lib/lang";
import { login } from "../actions";
import { Header } from "../shared";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string; role?: string }>;
}) {
  const p = await searchParams,
    lang = await getLang(),
    t = translator(lang);
  if (await currentRole()) redirect("/");
  return (
    <>
      <Header />
      <main className="login">
        <div className="intro">
          <div className="eyebrow">
            {t(
              "सारण जिला · आय प्रमाणपत्र",
              "Saran district · Income certificate",
            )}
          </div>
          <h1>{t("आवेदन समीक्षा कार्यकक्ष", "Application review workspace")}</h1>
          <p>
            {t(
              "आवेदन की प्रारंभिक जाँच, स्थानीय सत्यापन और अधिकारी का निर्णय एक जगह दर्ज करें।",
              "Record intake, field verification and the officer’s decision in one place.",
            )}
          </p>
          <div className="steps">
            {roles.counter[lang]} <i /> {roles.field[lang]} <i />{" "}
            {roles.officer[lang]}
          </div>
        </div>
        <section className="panel">
          <h2>{t("कार्यकक्ष में प्रवेश", "Workspace sign-in")}</h2>
          <form action={login}>
            <input type="hidden" name="next" value={p.next ?? ""} />
            <label>
              {t("अपनी भूमिका चुनें", "Select your role")}
              <select name="role" defaultValue={p.role ?? "counter"}>
                {Object.entries(roles).map(([k, v]) => (
                  <option value={k} key={k}>
                    {v[lang]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("पासवर्ड", "Password")}
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            {p.error && (
              <p role="alert">
                {t("भूमिका और पासवर्ड फिर जाँचें।", "Check your role and password.")}
              </p>
            )}
            <button>{t("प्रवेश करें", "Sign in")}</button>
          </form>
        </section>
      </main>
    </>
  );
}
