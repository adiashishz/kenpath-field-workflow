export const stages = {
  intake: "प्रारंभिक जाँच",
  field: "स्थानीय सत्यापन",
  decision: "निर्णय के लिए",
  returned: "सुधार के लिए",
  approved: "स्वीकृत",
  rejected: "अस्वीकृत",
} as const;
export type Stage = keyof typeof stages;
export const roles = {
  counter: "आरटीपीएस काउंटर",
  field: "हल्का कर्मचारी",
  officer: "राजस्व अधिकारी",
} as const;
export type Role = keyof typeof roles;
export const owner: Partial<Record<Stage, Role>> = {
  intake: "counter",
  returned: "counter",
  field: "field",
  decision: "officer",
};
export const actions: Record<Stage, Partial<Record<Stage, string>>> = {
  intake: { field: "सत्यापन के लिए भेजें", returned: "सुधार के लिए लौटाएँ" },
  field: { decision: "जाँच रिपोर्ट भेजें", returned: "सुधार के लिए लौटाएँ" },
  decision: {
    approved: "स्वीकृत करें",
    rejected: "अस्वीकृत करें",
    returned: "सुधार के लिए लौटाएँ",
  },
  returned: { intake: "सुधार दर्ज करके फिर भेजें" },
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
export const circles = [
  "अमनौर",
  "बनियापुर",
  "छपरा सदर",
  "दरियापुर",
  "दिघवारा",
  "एकमा",
  "गरखा",
  "इसुआपुर",
  "जलालपुर",
  "लहलादपुर",
  "मकेर",
  "मांझी",
  "मढ़ौरा",
  "मशरक",
  "नगरा",
  "पानापुर",
  "परसा",
  "रिविलगंज",
  "सोनपुर",
  "तरैया",
];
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
