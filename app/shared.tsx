import Link from "next/link";
import { logout } from "./actions";
import {
  roleLabels,
  circles,
  circleLabel,
  type Role,
  type Case,
} from "../lib/domain";
export function Header({ role }: { role?: Role }) {
  return (
    <header>
      <div className="bar">
        <Link className="brand" href="/">
          <span className="seal" aria-hidden="true">
            अ
          </span>
          <span>
            अंचल साथी<small>सारण · बिहार (Saran, Bihar)</small>
          </span>
        </Link>
        {role && (
          <div className="account">
            <span>{roleLabels[role]}</span>
            <form action={logout}>
              <button className="quiet">साइन आउट (Sign out)</button>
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
        आवेदक का नाम (Applicant name)
        <input
          required
          maxLength={100}
          name="applicant"
          defaultValue={c?.applicant}
        />
      </label>
      <label>
        अंचल (Circle)
        <select name="circle" required defaultValue={c?.circle ?? ""}>
          <option disabled value="">
            अंचल चुनें (Select a circle)
          </option>
          {circles.map((x) => (
            <option key={x} value={x}>
              {circleLabel(x)}
            </option>
          ))}
        </select>
      </label>
      <label>
        आय का स्रोत (Income source)
        <input
          required
          name="source"
          maxLength={160}
          defaultValue={c?.source}
        />
      </label>
      <label>
        घोषित वार्षिक आय (Declared annual income in ₹)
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
        संलग्नक और आय का विवरण (Supporting documents and income details)
        <textarea
          required
          maxLength={2000}
          name="evidence"
          defaultValue={c?.evidence}
          rows={3}
        />
      </label>
      <p className="wide input-hint">
        आप हिंदी, हिंग्लिश या अंग्रेज़ी में लिख सकते हैं। (You can type in Hindi, Hinglish
        or English.)
      </p>
    </div>
  );
}
