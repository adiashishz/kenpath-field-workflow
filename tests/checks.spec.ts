import { test, expect } from "@playwright/test";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { localBrief, modelBrief, parseBrief } from "../lib/assist";
import { incomeFlags } from "../lib/income";
import type { Case, Event, Stage } from "../lib/domain";

const example = (
  income: number,
  evidence: string,
  stage: Stage = "intake",
  source = "वेतन",
): Case => ({
  id: 1,
  applicant: "Test",
  circle: "गरखा",
  source,
  income,
  evidence,
  stage,
  version: 1,
  received: new Date(),
});
const event = (stage: Stage, note: string): Event => ({
  id: "1",
  actor: "हल्का कर्मचारी",
  stage,
  note,
  at: new Date(),
});

const matching: [number, string][] = [
  [108000, "आवेदन में मासिक आय ९,००० रुपये है।"],
  [108000, "Payslip shows Rs. 9,000 per month. Annual income Rs 1,08,000/-"],
  [108000, "monthly income is 9000 and annual 108000"],
  [108000, "9 हज़ार महीना"],
  [120000, "सालाना आय 1.2 लाख है"],
  [54000, "Worked 6 months at 9000 per month"],
  [84000, "खेती से वार्षिक 40000, दिहाड़ी से वार्षिक 44000"],
  [60000, "Daily wage 600. Bank passbook for 2025-26 attached."],
  [60000, "Kharif sale receipt for 22000. Phone 9876543210."],
  [144000, "वेतन पर्ची में मासिक आय दर्ज है। आवेदन में वार्षिक राशि दी गई है।"],
];
for (const [income, evidence] of matching)
  test(`no income flag: ${evidence}`, () => {
    expect(incomeFlags(example(income, evidence), [])).toEqual([]);
  });

const conflicting: [number, string, string][] = [
  [50000, "वेतन पर्ची में मासिक आय 9000 रुपये दर्ज है।", "₹1,08,000"],
  [50000, "Payslip: 9k per month", "₹1,08,000"],
  [50000, "घोषणा में वार्षिक 50000, पर्ची में मासिक 9000", "₹1,08,000"],
  [60000, "Form 16 shows annual income of 2.5 lakh", "₹2,50,000"],
];
for (const [income, evidence, amount] of conflicting)
  test(`income flag: ${evidence}`, () => {
    const flags = incomeFlags(example(income, evidence), []);
    expect(flags).toHaveLength(1);
    expect(flags[0].hi).toContain(amount);
    expect(flags[0].en).toContain(amount);
  });

test("the latest field report is compared only at the decision stage", () => {
  const history = [
    event("decision", "जाँच में वार्षिक आय 60000 मिली।"),
    event("decision", "जाँच में आय 200000 रुपये मिली।"),
  ];
  const c = example(60000, "स्वघोषणा", "decision");
  expect(incomeFlags(c, history)[0].en).toContain("₹2,00,000");
  expect(incomeFlags({ ...c, stage: "intake" }, history)).toEqual([]);
});

test("an unreadable document takes priority over income words", () => {
  const blurry = "पेंशन पर्ची की प्रति धुंधली है। वार्षिक आय स्वघोषणा में दर्ज है।";
  expect(
    localBrief(example(72000, blurry), [], "hi").points[0].detail,
  ).toContain("कौन-सा हिस्सा पढ़ा नहीं जा रहा");
  expect(
    localBrief(example(72000, blurry), [], "en").points[0].detail,
  ).toContain("Which part cannot be read?");
  expect(
    localBrief(
      example(72000, "Pension slip is not blurry, monthly amount shown"),
      [],
      "en",
    ).points[0].detail,
  ).toContain("Which period does the slip cover?");
});

test("the model receives the language, checks and case facts, but no name", async () => {
  const reply = {
    summary: "पर्ची जाँचें",
    points: [{ title: "अवधि", detail: "महीने पूछें।", source: "documents" }],
  };
  let status = 200,
    sent = "";
  const server = createServer(async (req, res) => {
    sent = "";
    for await (const chunk of req) sent += chunk;
    res.writeHead(status, { "Content-Type": "application/json" });
    const content = JSON.stringify(reply);
    res.end(JSON.stringify({ choices: [{ message: { content } }] }));
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const saved = { ...process.env };
  process.env.AI_BASE_URL = `http://127.0.0.1:${(server.address() as AddressInfo).port}/v1/`;
  process.env.AI_MODEL = "test-model";
  try {
    const c = {
      ...example(50000, "मासिक आय 9000"),
      applicant: "Private Person",
    };
    const flags = incomeFlags(c, []);
    expect(await modelBrief(c, [], "hi", flags)).toEqual(reply);
    expect(sent).toContain("Devanagari");
    expect(sent).toContain("₹1,08,000");
    expect(sent).not.toContain("Private Person");
    await modelBrief(c, [], "en", flags);
    expect(sent).toContain("plain English");
    status = 429;
    await expect(modelBrief(c, [], "en", flags)).rejects.toThrow("429");
  } finally {
    process.env = saved;
    server.close();
  }
});

test("only well-formed points from the model are shown", () => {
  const good = { title: "Period", detail: "Ask why.", source: "documents" };
  const brief = { summary: "Check", points: [good, { title: "No detail" }] };
  expect(parseBrief("```json\n" + JSON.stringify(brief) + "\n```")).toEqual({
    summary: "Check",
    points: [good],
  });
  expect(() => parseBrief("plain text")).toThrow("invalid JSON");
  expect(() => parseBrief('{"summary":"x","points":[]}')).toThrow("no usable");
  expect(() => parseBrief(null)).toThrow("no text");
});
