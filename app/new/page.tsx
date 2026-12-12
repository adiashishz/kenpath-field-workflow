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
          आवेदन पंजी
        </Link>
        <h1>नया आवेदन</h1>
        <section className="panel">
          <form action={newCase}>
            <Fields />
            {(await searchParams).error && (
              <p role="alert">कृपया सभी विवरण जाँचें।</p>
            )}
            <button>आवेदन दर्ज करें</button>
          </form>
        </section>
      </main>
    </>
  );
}
