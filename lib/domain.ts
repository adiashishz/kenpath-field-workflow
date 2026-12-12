export const stages = {
  intake: "प्रारंभिक जाँच (Initial review)",
  field: "स्थानीय सत्यापन (Field verification)",
  decision: "निर्णय के लिए (Awaiting decision)",
  returned: "सुधार के लिए (Needs correction)",
  approved: "स्वीकृत (Approved)",
  rejected: "अस्वीकृत (Rejected)",
} as const;
export type Stage = keyof typeof stages;
export const roles = {
  counter: "आरटीपीएस काउंटर",
  field: "हल्का कर्मचारी",
  officer: "राजस्व अधिकारी",
} as const;
export type Role = keyof typeof roles;
export const roleLabels: Record<Role, string> = {
  counter: "आरटीपीएस काउंटर (RTPS counter)",
  field: "हल्का कर्मचारी (Field worker)",
  officer: "राजस्व अधिकारी (Revenue officer)",
};
export function actorLabel(actor: string) {
  const role = (Object.keys(roles) as Role[]).find(
    (key) => roles[key] === actor,
  );
  return role ? roleLabels[role] : actor;
}

export const owner: Partial<Record<Stage, Role>> = {
  intake: "counter",
  returned: "counter",
  field: "field",
  decision: "officer",
};
export const actions: Record<Stage, Partial<Record<Stage, string>>> = {
  intake: {
    field: "सत्यापन के लिए भेजें (Send for verification)",
    returned: "सुधार के लिए लौटाएँ (Return for correction)",
  },
  field: {
    decision: "जाँच रिपोर्ट भेजें (Submit field report)",
    returned: "सुधार के लिए लौटाएँ (Return for correction)",
  },
  decision: {
    approved: "स्वीकृत करें (Approve)",
    rejected: "अस्वीकृत करें (Reject)",
    returned: "सुधार के लिए लौटाएँ (Return for correction)",
  },
  returned: { intake: "सुधार दर्ज करके फिर भेजें (Save corrections and resubmit)" },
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
export function circleLabel(circle: string) {
  const english = circleNames.get(circle);
  return english ? `${circle} (${english})` : circle;
}
export const ref = (id: number) => "SRN-" + String(id).padStart(4, "0");
export const date = (d: Date) =>
  new Intl.DateTimeFormat("hi-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(d);
export const money = (n: number) =>
  new Intl.NumberFormat("hi-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
export const daysOld = (received: Date) =>
  Math.max(0, Math.floor((Date.now() - received.getTime()) / 86400000));
