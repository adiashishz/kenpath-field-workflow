import Link from "next/link";
import { logout } from "./actions";
import { roles, circles, type Role, type Case } from "../lib/domain";
export function Header({ role }: { role?: Role }) {
  return (
    <header>
      <div className="bar">
        <Link className="brand" href="/">
          <span className="seal" aria-hidden="true">
            अ
          </span>
          <span>
            अंचल साथी<small>सारण · बिहार</small>
          </span>
        </Link>
        {role && (
          <div className="account">
            <span>{roles[role]}</span>
            <form action={logout}>
              <button className="quiet">साइन आउट</button>
            </form>
          </div>
        )}
      </div>
    </header>
  );
}
export function Fields({ c }: { c?: Case }) {
  return (
    <div className="fields">
      <label>
        आवेदक का नाम
        <input
          required
          maxLength={100}
          name="applicant"
          defaultValue={c?.applicant}
        />
      </label>
      <label>
        अंचल
        <select name="circle" required defaultValue={c?.circle ?? ""}>
          <option disabled value="">
            अंचल चुनें
          </option>
          {circles.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label>
        आय का स्रोत
        <input
          required
          name="source"
          maxLength={160}
          defaultValue={c?.source}
        />
      </label>
      <label>
        घोषित वार्षिक आय (₹)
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
        संलग्नक और आय का विवरण
        <textarea
          required
          maxLength={2000}
          name="evidence"
          defaultValue={c?.evidence}
          rows={3}
        />
      </label>
    </div>
  );
}
