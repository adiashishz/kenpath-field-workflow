import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "../../lib/db";
import { newCase } from "../actions";
import { Fields, Header } from "../shared";
export default async function New({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const role = await requireRole();
  if (role !== "counter") redirect("/");
  return (
    <>
      <Header role={role} />
      <main>
        <Link className="back" href="/">
          आवेदन पंजी (Application register)
        </Link>
        <h1>नया आवेदन (New application)</h1>
        <section className="panel">
          <form action={newCase}>
            <Fields />
            {(await searchParams).error && (
              <p role="alert">
                कृपया सभी विवरण जाँचें। (Check all application details.)
              </p>
            )}
            <button>आवेदन दर्ज करें (Register application)</button>
          </form>
        </section>
      </main>
    </>
  );
}
