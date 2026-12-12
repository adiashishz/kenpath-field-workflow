"use client";
import { useState } from "react";
export function Assistant({ id, version }: { id: number; version: number }) {
  const [text, setText] = useState(""),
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
      setMode(data.mode);
      setText(
        data.version === version
          ? data.text
          : "आवेदन बदल गया है। नया विवरण देखने के लिए पृष्ठ फिर खोलें।",
      );
    } catch {
      setText("सहायता अभी उपलब्ध नहीं है। आप आवेदन की जाँच जारी रख सकते हैं।");
      setMode("");
    } finally {
      setBusy(false);
    }
  }
  return (
    <aside className="assist panel">
      <div className="eyebrow">समीक्षा सहायता</div>
      <h2>जाँच सहायक</h2>
      <p>आवेदन के आधार पर जाँच के बिंदु देखें। अंतिम निर्णय अधिकारी का है।</p>
      {text && (
        <div className="brief" aria-live="polite">
          <small>{mode}</small>
          <p>{text}</p>
        </div>
      )}
      <button className="secondary" disabled={busy} onClick={load}>
        {busy ? "तैयार हो रहा है…" : text ? "फिर से देखें" : "सुझाव देखें"}
      </button>
    </aside>
  );
}
