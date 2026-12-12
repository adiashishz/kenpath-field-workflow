import { redirect } from "next/navigation";
import { currentRole } from "../../lib/db";
import { roles } from "../../lib/domain";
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
          <div className="eyebrow">सारण जिला · आय प्रमाणपत्र</div>
          <h1>
            आवेदन समीक्षा
            <br />
            कार्यकक्ष
          </h1>
          <p>
            आवेदन की प्रारंभिक जाँच, स्थानीय सत्यापन और अधिकारी का निर्णय एक जगह दर्ज
            करें।
          </p>
          <div className="steps">
            काउंटर <i /> हल्का कर्मचारी <i /> राजस्व अधिकारी
          </div>
        </div>
        <section className="panel">
          <h2>कार्यकक्ष में प्रवेश</h2>
          <form action={login}>
            <input type="hidden" name="next" value={p.next ?? ""} />
            <label>
              अपनी भूमिका चुनें
              <select name="role" defaultValue={p.role ?? "counter"}>
                {Object.entries(roles).map(([k, v]) => (
                  <option value={k} key={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label>
              पासवर्ड
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            {p.error && <p role="alert">भूमिका और पासवर्ड फिर जाँचें।</p>}
            <button>प्रवेश करें</button>
          </form>
        </section>
      </main>
    </>
  );
}
