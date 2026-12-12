export type Lang = "hi" | "en";
export type Text = Record<Lang, string>;
export const translator = (lang: Lang) => (hi: string, en: string) =>
  lang === "hi" ? hi : en;
export const stages = {
  intake: { hi: "प्रारंभिक जाँच", en: "Initial review" },
  field: { hi: "स्थानीय सत्यापन", en: "Field verification" },
  decision: { hi: "निर्णय के लिए", en: "Awaiting decision" },
  returned: { hi: "सुधार के लिए", en: "Needs correction" },
  approved: { hi: "स्वीकृत", en: "Approved" },
  rejected: { hi: "अस्वीकृत", en: "Rejected" },
} as const;
export type Stage = keyof typeof stages;
export const roles = {
  counter: { hi: "आरटीपीएस काउंटर", en: "RTPS counter" },
  field: { hi: "हल्का कर्मचारी", en: "Field worker" },
  officer: { hi: "राजस्व अधिकारी", en: "Revenue officer" },
} as const;
export type Role = keyof typeof roles;
// Events store the Hindi role name as the actor.
export function actorLabel(actor: string, lang: Lang) {
  const role = Object.values(roles).find((r) => r.hi === actor);
  return role ? role[lang] : actor;
}
export const owner: Partial<Record<Stage, Role>> = {
  intake: "counter",
  returned: "counter",
  field: "field",
  decision: "officer",
};
export const actions: Record<Stage, Partial<Record<Stage, Text>>> = {
  intake: {
    field: { hi: "सत्यापन के लिए भेजें", en: "Send for verification" },
    returned: { hi: "सुधार के लिए लौटाएँ", en: "Return for correction" },
  },
  field: {
    decision: { hi: "जाँच रिपोर्ट भेजें", en: "Submit field report" },
    returned: { hi: "सुधार के लिए लौटाएँ", en: "Return for correction" },
  },
  decision: {
    approved: { hi: "स्वीकृत करें", en: "Approve" },
    rejected: { hi: "अस्वीकृत करें", en: "Reject" },
    returned: { hi: "सुधार के लिए लौटाएँ", en: "Return for correction" },
  },
  returned: {
    intake: { hi: "सुधार दर्ज करके फिर भेजें", en: "Save corrections and resubmit" },
  },
  approved: {},
  rejected: {},
};
export type Case = {
  id: number;
  applicant: string;
  circle: string;
  source: string;
  income: number;
  evidence: string;
  stage: Stage;
  version: number;
  received: Date;
};
export type Event = {
  id: string;
  actor: string;
  stage: Stage;
  note: string;
  at: Date;
};
const circleNames = new Map([
  ["अमनौर", "Amnour"],
  ["बनियापुर", "Baniyapur"],
  ["छपरा सदर", "Chapra Sadar"],
  ["दरियापुर", "Dariyapur"],
  ["दिघवारा", "Dighwara"],
  ["एकमा", "Ekma"],
  ["गरखा", "Garkha"],
  ["इसुआपुर", "Isuapur"],
  ["जलालपुर", "Jalalpur"],
  ["लहलादपुर", "Lahladpur"],
  ["मकेर", "Maker"],
  ["मांझी", "Manjhi"],
  ["मढ़ौरा", "Marhaura"],
  ["मशरक", "Mashrakh"],
  ["नगरा", "Nagra"],
  ["पानापुर", "Panapur"],
  ["परसा", "Parsa"],
  ["रिविलगंज", "Rivilganj"],
  ["सोनपुर", "Sonpur"],
  ["तरैया", "Taraiya"],
]);
export const circles = [...circleNames.keys()];
export const circleLabel = (circle: string, lang: Lang) =>
  lang === "en" ? (circleNames.get(circle) ?? circle) : circle;
export const ref = (id: number) => "SRN-" + String(id).padStart(4, "0");
const locale = { hi: "hi-IN", en: "en-IN" };
export const date = (d: Date, lang: Lang) =>
  new Intl.DateTimeFormat(locale[lang], {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(d);
export const time = (d: Date, lang: Lang) =>
  d.toLocaleTimeString(locale[lang], {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
  });
export const money = (n: number, lang: Lang = "hi") =>
  new Intl.NumberFormat(locale[lang], {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
export const daysOld = (received: Date) =>
  Math.max(0, Math.floor((Date.now() - received.getTime()) / 86400000));
