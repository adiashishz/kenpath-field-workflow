import { redirect } from "next/navigation";
import { currentRole } from "../../lib/db";
import { roleLabels } from "../../lib/domain";
import { login } from "../actions";
import { Header } from "../shared";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string; role?: string }>;
}) {
  const p = await searchParams;
  if (await currentRole()) redirect("/");
  return (
    <>
      <Header />
      <main className="login">
        <div className="intro">
          <div className="eyebrow">
            सारण जिला · आय प्रमाणपत्र (Saran district · Income certificate)
          </div>
          <h1>
            आवेदन समीक्षा
            <br />
            कार्यकक्ष{" "}
            <span className="subtitle">(Application review workspace)</span>
          </h1>
          <p>
            आवेदन की प्रारंभिक जाँच, स्थानीय सत्यापन और अधिकारी का निर्णय एक जगह दर्ज
            करें। (Record intake, field verification and the officer’s decision in
            one place.)
          </p>
          <div className="steps">
            {roleLabels.counter} <i /> {roleLabels.field} <i />{" "}
            {roleLabels.officer}
          </div>
        </div>
        <section className="panel">
          <h2>कार्यकक्ष में प्रवेश (Workspace sign-in)</h2>
          <form action={login}>
            <input type="hidden" name="next" value={p.next ?? ""} />
            <label>
              अपनी भूमिका चुनें (Select your role)
              <select name="role" defaultValue={p.role ?? "counter"}>
                {Object.entries(roleLabels).map(([k, v]) => (
                  <option value={k} key={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label>
              पासवर्ड (Password)
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            {p.error && (
              <p role="alert">
                भूमिका और पासवर्ड फिर जाँचें। (Check your role and password.)
              </p>
            )}
            <button>प्रवेश करें (Sign in)</button>
          </form>
        </section>
      </main>
    </>
  );
}
