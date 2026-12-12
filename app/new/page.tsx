import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "../../lib/db";
import { translator } from "../../lib/domain";
import { getLang } from "../../lib/lang";
import { newCase } from "../actions";
import { Fields, Header } from "../shared";
export default async function New({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const role = await requireRole(),
    t = translator(await getLang());
  if (role !== "counter") redirect("/");
  return (
    <>
      <Header role={role} />
      <main>
        <Link className="back" href="/">
          {t("आवेदन पंजी", "Application register")}
        </Link>
        <h1>{t("नया आवेदन", "New application")}</h1>
        <section className="panel">
          <form action={newCase}>
            <Fields />
            {(await searchParams).error && (
              <p role="alert">
                {t("कृपया सभी विवरण जाँचें।", "Check all application details.")}
              </p>
            )}
            <button>{t("आवेदन दर्ज करें", "Register application")}</button>
          </form>
        </section>
      </main>
    </>
  );
}
