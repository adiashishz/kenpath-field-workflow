# अंचल साथी (Anchal Saathi)

A review workspace for income certificate applications in Saran district, Bihar. A counter operator, a field worker and a Revenue Officer each get a queue of pending cases, help with what to check, and a full history of every handoff. The interface is in Hindi, with an English switch on every page. All people and cases in the demo are fictional.

**Live demo:** https://kenpath-field-workflow-zeta.vercel.app (password for every role: `Anchal-Demo-26`)

## The problem and who it affects

Families in Bihar use an income certificate (आय प्रमाणपत्र) as proof of income for [scholarships, fee concessions and government schemes](https://biharhelp.in/bihar-income-certificate-new-process-2026/). A delayed or wrongly returned application can hold up the benefit that depends on it.

Before a certificate is issued, staff have to judge whether a declared yearly income is believable. The evidence is often indirect: a monthly payslip, a receipt for one harvest, a few months of daily wages or a blurry pension slip. The check passes between people, and three things can go wrong:

- **A mismatch is missed.** A payslip shows a monthly amount and the declaration a yearly one, so someone has to notice and do the sum.
- **The field visit asks the wrong question.** The field worker has to work out from the file what is actually in doubt.
- **Context is lost between desks.** The officer needs to know what was declared, what was found and why a case was sent back.

It affects applicants waiting for a certificate and the three kinds of staff who handle the file. This account comes from public documents and the nature of the evidence. I have not interviewed staff in Saran, so the workflow needs their review before real use.

## What the application does

| Step | Who | What they do | Where it can go |
| --- | --- | --- | --- |
| 1. Initial review (प्रारंभिक जाँच) | RTPS counter | Registers the application and checks the documents | Field verification, or returned |
| 2. Field verification (स्थानीय सत्यापन) | Field worker (हल्का कर्मचारी) | Checks the income locally and writes a report | Decision, or returned |
| 3. Decision (निर्णय) | Revenue Officer (राजस्व अधिकारी) | Compares the declaration with the report | Approved, rejected, or returned |
| Correction (सुधार) | RTPS counter | Corrects a returned application | Back to initial review |

- **Queue:** each role opens on its own cases, oldest first, with the days pending shown.
- **Reasons:** every move needs a written reason, and only the role responsible for a step can make it.
- **History:** the timeline shows who did what, when and why. Corrections keep both the old and new details.
- **Typing:** notes can be in Hindi, Hinglish or English. They stay as written when the interface language changes.

### Try it in three minutes

Open the [live demo](https://kenpath-field-workflow-zeta.vercel.app) and use the password `Anchal-Demo-26` for every role. Use the button at the top right to switch to English.

1. Sign in as **RTPS counter** and open **राजेश कुमार**. The app has flagged that a ₹9,000 monthly payslip does not fit a declared ₹50,000 a year. Choose **Show suggestions** for what to check.
2. Enter a reason and choose **Send for verification**, then **Sign in as that role** to continue as the field worker.
3. Write a report with a different yearly income, for example `Annual income found: 108000`, and submit it.
4. Continue as the **Revenue officer**. The report is compared with the declaration. Approve, reject or return the case, and read the history.

## Where AI helps, and why

| Step | What the assistant does | Why it helps there |
| --- | --- | --- |
| Initial review | Points out what is unclear or missing in the documents | A gap found at the counter can be fixed before a field visit |
| Field verification | Suggests questions for this applicant's kind of income | The visit focuses on what is in doubt |
| Decision | Compares the field report with the declaration | The officer sees unresolved differences in one place |
| Correction | Explains what the return reason asks for | The same problem is less likely to come back |

There are three layers, each used for what it does reliably:

1. **Income check (plain code, always on).** [`lib/income.ts`](lib/income.ts) finds rupee amounts in the notes, including Hindi digits, `लाख` and `9k`. It converts monthly amounts to yearly and flags anything more than 5% away from the declaration. This is arithmetic, so it does not use a language model.
2. **Language model (optional).** Writes a one-line summary and up to three numbered points for the current step, in the interface language. Each point names what it is based on: the application, the documents or the history. The app checks the structure of each answer before showing it. The model receives the income check's results and is told not to do its own sums.
3. **Local assistant (fallback).** A small naïve Bayes classifier picks a suitable question using word lists shipped with the app. It runs when no model is configured, or when the model fails, takes over 12 seconds or returns an unusable answer. The screen always shows which one answered.

**The worker always decides.** The assistant cannot change a case, and the model is told never to recommend approval or rejection. Workers write their own reasons.

**Limits.** The income check reads free text, so it can miss unusual wording, and a flag may have a good explanation such as seasonal work. No flag does not mean the income is correct. The local assistant has a small vocabulary and can pick a less useful question.

**Privacy.** The model receives the income, documents and history notes, but not the applicant name field. Names typed into notes would still be sent. Free API tiers may use submitted content to improve their products, so they suit this fictional demo only. Real citizens' data would need a suitable contract or a model hosted by the department, which the app supports by changing `AI_BASE_URL`.

## Measuring impact

**The test.** Give Hindi-speaking counter and field staff two matched sets of fictional cases with known errors planted in them. Each person reviews one set with the assistant and one without. Half start with it and half without, so practice does not favour either.

| Measure | How | What success looks like |
| --- | --- | --- |
| Missed problems | Planted errors not caught ÷ all planted errors | Clearly lower with the assistant |
| Review time | Median active minutes per case | Lower, or the same with fewer misses |
| Unnecessary returns | Returns with no planted error ÷ all returns | No increase |
| Suggestion quality | Workers mark each suggestion useful, obvious or wrong | Few marked wrong |

Accuracy comes first: faster reviews that miss more problems would count as a failure. In a later pilot, the case history already holds the timestamps needed for days at each step, returns per case and the share decided within the service period.

**Why I think it will work.** These are expectations, not results:

- Comparing monthly and yearly amounts is repetitive and easy to skip under pressure, and code does it the same way every time.
- Problems are raised at the first step that can fix them, which should avoid some wasted visits and repeat returns.
- It adds little work. The income check appears without a click, and suggestions are optional.

The main risk is over-trust, where staff stop checking cases that have no flag. The test should therefore include errors the assistant cannot detect.

## Technical decisions

- **Next.js and PostgreSQL in one application.** Pages are rendered on the server, so little JavaScript reaches the phone. The assistant panel is the only client component.
- **Safe handoffs.** Each move locks the case, checks the role, the allowed move and the case version, then saves the change and its history entry in one transaction. An out-of-date browser tab gets a message instead of overwriting newer work.
- **Workflow as data.** Steps, owners and allowed moves are in [`lib/domain.ts`](lib/domain.ts), so the screens and server follow the same rules.
- **One language at a time.** Showing Hindi and English together crowded small screens. The choice is kept in a cookie, and Hindi is the default.
- **Any compatible model.** The app calls a standard chat-completions endpoint, so the provider can change without code changes.
- **Sessions.** Tokens are random, stored only as hashes and expire after eight hours.

**Left out of this demo:** individual staff accounts (the history records a role, not a person), document uploads (documents are described in text), digital signatures, certificate delivery and paging for very long queues. Days pending are elapsed days, not a legal deadline, because that would need the official holiday calendar.

## Basis for the workflow

Bihar ServicePlus lists income certificates issued at Revenue Officer level, with example enclosures and a ten-day service period that excludes government holidays. The applicant manual describes a halka worker or other staff providing a verification report. Splitting the work into three queues, the return loop and the sorting are my design choices.

- [Bihar RO-level service listing](https://serviceonline.bihar.gov.in/getServiceDesc.html?serviceId=4640013&state=10&tempId=747)
- [Bihar ServicePlus applicant manual](https://serviceonline.bihar.gov.in/resources/homePage/10/Document/Bihar_Applicant_User_Manual.pdf)
- [Saran district circles](https://saran.nic.in/tehsil/)

## Run it locally

You need Node.js 22.12 or later and Docker.

```sh
cp .env.example .env.local
docker compose up -d --wait db
npm ci
npm run db:setup
npm run dev
```

Open http://localhost:3000. To use your own PostgreSQL, create an empty database, set `DATABASE_URL` in `.env.local` and skip the Docker command. Running `db:setup` again keeps existing work.

### Connect a language model (optional)

Set these in `.env.local` and restart. For Gemini, create a key in Google AI Studio:

```sh
AI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
AI_MODEL=gemini-3.5-flash-lite
AI_API_KEY=your-key
```

I compared three free Gemini models on four sample cases. `gemini-3.5-flash-lite` gave specific questions in one to two seconds. `gemini-4-hydrogen` was more detailed but took about five seconds even with reduced reasoning, and `gemini-3.8-flash` timed out. For a worker with a queue, the faster answer is more useful.

For a model on your own machine, such as one served by Ollama, use `AI_BASE_URL=http://localhost:11434/v1` and that model's name. No key is needed.

### Deploy

The app runs on any Node.js host with PostgreSQL, such as Vercel with Neon, which the live demo uses. Run `npm run db:setup` once with `DATABASE_URL` pointing at the hosted database. Then set `DATABASE_URL`, `DEMO_PASSWORD`, `COOKIE_SECURE=true` and the optional `AI_` variables on the host.

### Tests

`npm run check` checks types. The tests cover the income check, the assistant and one full case on a phone-sized screen, including a correction, a conflicting edit and both languages. They create fictional cases, so use a separate database and leave the `AI_` variables empty. With the app running:

```sh
npx playwright install chromium
TEST_BASE_URL=http://localhost:3000 npx playwright test
```

Set `CHROME_BIN` to use a browser you already have.
