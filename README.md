# अंचल साथी | Saran income-certificate workbench

A Hindi work queue for a counter operator, a field verifier and a Revenue Officer in Saran, Bihar. A worker can see the oldest pending cases, read the income declaration and supporting notes, request a correction, and record a reasoned decision. Each case keeps its history across handoffs. All seeded people and case records are fictional.

## Try it locally

Use Node.js 22.12+ and either Docker Compose or a dedicated PostgreSQL database. The bundled Compose file exposes PostgreSQL only on local port 5438.

```sh
cp .env.example .env.local
docker compose up -d --wait db
npm ci
npm run db:setup
npm run dev
```

Open http://localhost:3000. Select a role and use the example password `Anchal-Demo-26`. To use an existing PostgreSQL instance, create an empty database, set `DATABASE_URL` in `.env.local`, and skip the Compose command. Repeating setup preserves existing work. Keep actual credentials outside version control. Set `COOKIE_SECURE=true` for an HTTPS deployment.

## Reviewer walkthrough

The interface puts Hindi first and shows English labels in parentheses. Type names, document details and review notes in Hindi, Hinglish or English. For example, use `Pension` and `The pension slip is blurry`.

1. Enter as **आरटीपीएस काउंटर**. Open **नया आवेदन दर्ज करें**, enter a fictional case and describe its evidence. At intake, choose **सुझाव देखें** for a review prompt.
2. Return a case with a reason, correct its details and resubmit. The case returns to intake. The timeline keeps the previous and corrected declarations.
3. Forward the case to local verification. Choose **उस भूमिका से प्रवेश करें** and sign in as **हल्का कर्मचारी**. Review the case, check the suggested field question and record the actual findings.
4. Send the report and sign in as **राजस्व अधिकारी**. Compare the report and declaration, enter your reason and approve, reject or return the case. Closed cases appear under **निर्णय हो चुके**.

The register sorts by age and lets workers search by name, circle or case reference. Pending age uses elapsed calendar days. Bihar lists a ten-day delivery period excluding government holidays. Computing statutory deadlines would require the applicable holiday calendar.

## Basis for the workflow

Bihar ServicePlus lists RO-level income certificate issuance and example enclosures. The applicant manual describes a halka worker or other staff providing a verification report. The demo models intake, field verification and officer decision as separate roles. The return loop, queue ordering and role permissions are prototype design choices. Saran's circle list supplies the geography. Local staff still need to validate the handoffs and terminology. Supporting records are represented by text descriptions. An approval records a demo decision. Official signatures and certificate delivery belong to the government system.

- [Bihar RO-level service listing](https://serviceonline.bihar.gov.in/getServiceDesc.html?serviceId=4640013&state=10&tempId=747)
- [Bihar ServicePlus applicant manual](https://serviceonline.bihar.gov.in/resources/homePage/10/Document/Bihar_Applicant_User_Manual.pdf)
- [Saran district circles](https://saran.nic.in/tehsil/)

## Assistance and officer control

The local assistant uses a small multinomial naïve Bayes classifier trained on bundled Hindi phrases and common English and Hinglish terms to select a question about document clarity, income periods, seasonal agriculture or multiple income sources. Intake pairs it with declared facts. Field staff get a verification prompt. Decision review shows the declaration alongside the latest recorded field report. Correction review surfaces the latest return reason. Summaries and stage prompts use templates. The classifier has a small vocabulary and can select an irrelevant question.

An optional chat-completions-compatible service can generate Hindi review notes from the declaration, evidence description and history. Set `AI_BASE_URL` (including any version prefix), `AI_MODEL`, and, if needed, `AI_API_KEY` on the server. Case notes are sent to that provider only when configured and a user asks for assistance. Errors and timeouts fall back to the local aide. The UI labels the active mode. Each worker enters their own reason and explicitly submits an action. The assistance endpoint has no database write path.

## Technical decisions and checks

Next.js server components render the register and case history. A small client component requests assistance on demand. PostgreSQL stores cases, historical events and expiring, server-validated demo role sessions. A transaction checks the role, locks the current case, compares its version, updates the case and appends its event. A stale browser tab must reload its current state. The demo password authenticates test roles; a real deployment for staff would require individual identities.

Run `npm run build` for the production build and `npm run check` for type checking. A Playwright regression exercises the mobile workflow through correction, conflicting edits, role handoff, assistance, final approval and reload. Run the app against a separate test database with example credentials and the local assistant, then use:

```sh
npx playwright install chromium
TEST_BASE_URL=http://localhost:3000 npx playwright test
```

Set `CHROME_BIN` to use an installed Chromium-based browser. Tests create fictional cases in the target database.

## Measuring impact

Run a counterbalanced review exercise with Hindi-speaking workers using matched fictional cases. Alternate which cases each worker reviews with suggestions visible. Use the same reference discrepancies in both groups. Measure median active review time, missed discrepancies divided by known discrepancies, and unnecessary returns. Record confusing terms and irrelevant prompts. Faster review is valuable only alongside comparable or improved accuracy. This build has no measured field outcomes.
