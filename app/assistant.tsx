"use client";
import { useState } from "react";
import type { Brief, Point } from "../lib/assist";
import { translator, type Lang, type Stage, type Text } from "../lib/domain";
const headings: Partial<Record<Stage, Text>> = {
  intake: { hi: "भेजने से पहले जाँचें", en: "Check before sending" },
  field: { hi: "स्थानीय जाँच में पूछें", en: "Ask during the field check" },
  decision: { hi: "निर्णय से पहले देखें", en: "Check before deciding" },
  returned: { hi: "सुधार में देखें", en: "Check while correcting" },
};
const sourceLabels: Record<Point["source"], Text> = {
  application: { hi: "आवेदन", en: "Application" },
  documents: { hi: "संलग्नक विवरण", en: "Documents" },
  history: { hi: "आवेदन इतिहास", en: "History" },
};
export function Assistant({
  id,
  version,
  stage,
  lang,
  flags,
}: {
  id: number;
  version: number;
  stage: Stage;
  lang: Lang;
  flags: string[];
}) {
  const t = translator(lang);
  const [brief, setBrief] = useState<Brief | null>(null),
    [notice, setNotice] = useState(""),
    [mode, setMode] = useState(""),
    [busy, setBusy] = useState(false);
  async function load() {
    setBusy(true);
    try {
      const r = await fetch("/api/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!r.ok) throw Error();
      const data = await r.json();
      if (data.version !== version) {
        setBrief(null);
        setNotice(
          t(
            "आवेदन बदल गया है। नया विवरण देखने के लिए पृष्ठ फिर खोलें।",
            "The application changed. Reload to see the latest details.",
          ),
        );
        return;
      }
      setNotice("");
      setMode(data.mode);
      setBrief(data.brief);
    } catch {
      setBrief(null);
      setNotice(
        t(
          "सहायता अभी उपलब्ध नहीं है। आप आवेदन की जाँच जारी रख सकते हैं।",
          "Assistance is unavailable. You can continue reviewing the application.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <aside className="assist panel">
      <div className="eyebrow">{t("समीक्षा सहायता", "Review support")}</div>
      <h2>{t("जाँच सहायक", "Review assistant")}</h2>
      {flags.length > 0 && (
        <div className="flag">
          <b>{t("आय में अंतर मिला", "Income mismatch found")}</b>
          {flags.map((f) => (
            <p key={f}>{f}</p>
          ))}
        </div>
      )}
      <p>
        {t(
          "आवेदन के आधार पर जाँच के बिंदु देखें। अंतिम निर्णय अधिकारी का है।",
          "See what to check in this application. The officer makes the final decision.",
        )}
      </p>
      <div aria-live="polite" aria-busy={busy}>
        {notice && <p className="brief">{notice}</p>}
        {brief && (
          <div className="brief">
            {brief.summary && <p className="summary">{brief.summary}</p>}
            <h3>{headings[stage]?.[lang]}</h3>
            <ol>
              {brief.points.map((p, i) => (
                <li key={i}>
                  <b>{p.title}</b>
                  <p>{p.detail}</p>
                  <small>
                    {t("आधार: ", "Based on: ")}
                    {sourceLabels[p.source][lang]}
                  </small>
                </li>
              ))}
            </ol>
            <small className="mode">
              {t("सुझाव: ", "Suggested by: ")}
              {mode}
            </small>
          </div>
        )}
      </div>
      <button className="secondary" disabled={busy} onClick={load}>
        {busy
          ? t("तैयार हो रहा है…", "Loading…")
          : brief
            ? t("फिर से देखें", "Refresh suggestions")
            : t("सुझाव देखें", "Show suggestions")}
      </button>
    </aside>
  );
}
