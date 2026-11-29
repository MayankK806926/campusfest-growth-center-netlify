# CampusFest Sponsorship Growth Center (Challenge B)

**Author:** [Your Name] · **Challenge:** B, Sponsorship Growth · **City:** Bengaluru (planning assumption; the dataset names no city)

Deliverables: `CampusFest_Sponsorship_Growth_Strategy.pdf` (3 slides), `campusfest_growth_center.html` (dashboard + campaign/task manager + embedded Copilot), this README.
**Live product:** [paste the published artifact link here, after sharing it]

---

## 1. Sourced facts vs assumptions

| Type | Item |
|---|---|
| **Sourced** (from `Sponsor_Dataset.xlsx`) | 180 brands, 270 contacts, 6 sponsor campaigns, 950 unique interactions (953 rows, 3 import duplicates removed), 58 opportunities, latest stages, proposed/confirmed values, qualification states, targets (40/20 launch plan, 55/28 revised plan) |
| **Derived** (calculated by me from the data) | Funnel counts per campaign, win rates, average deal ₹93K, ~10-day cycle, 2025 pace line, concentration of value in 3 sources |
| **Assumed** | Cash collection (80% base / 90% stretch), stretch-case prospect and conversion uplifts, budgets per campaign (₹80K total), stage probabilities (10/20/40/60%), bet contribution and confidence estimates, 15% overlap haircut, Bengaluru as the city |
| **Not available** | Spend, cash received, attendee numbers, sponsor ROI, post-event outcomes, any real market benchmarks |

I did no external market research. All benchmarks come from the provided dataset. If you add external sources, list them here.

## 2. Data preparation

- Deduplicated interactions by `interaction_id`, qualification by `history_id`, opportunity history by `history_id` (identical IDs are import retries).
- Latest state per brand/opportunity as of 13 Apr 2025 end of day (event end), per the Read-me guidance (full-state versions, no summing history).
- Counted distinct **brands** per campaign, not outreach attempts (repeat outreach is not a new brand).
- "Confirmed value" is a reported partnership amount, **not** cash received.

Key results: 24 partnerships confirmed, ₹22.4L (20 cash = ₹20.0L, 4 in-kind = ₹2.4L), 60 qualified brands, largest deal ₹2L, average ₹93.3K, opportunity → confirmed took 5-13 days (median 10).

## 3. Calculations

**Base case (repeat 2025):** signed = Σ deals × average deal = 8×₹98K + 9×₹87K + 7×₹96K + 0 = **₹22.4L**. Cash = 22.4 × 80% = **₹17.9L**.

**Stretch:** warm 10 × ₹98K = 9.8L; creator 12 × ₹87K = 10.5L; inbound 9 × ₹96K = 8.6L; cold 3 × ₹70K = 2.1L → **₹31.0L** over 34 deals. Cash = 31.0 × 90% = **₹27.9L**.

**Conversion evidence (2025):** warm 8/8 brands signed; creator 9/19 (47%); inbound 7/17 (41%); cold email 0/91, LinkedIn 0/37, revival 0/20. Opportunity → confirmed in referral sources: 24/25.

**Bet maths (Slide 2):** gross = extra deals × average deal for that source (warm +2×98K = 1.95L; creator +3×87K = 2.65L; inbound +2×96K = 1.9L; cold +3×70K = 2.1L; collection +10 pts × 22.4L = 2.2L). Risk-adjusted = gross × confidence (65/60/55/30%) = 1.3 / 1.6 / 1.0 / 0.6L → 4.5L; × 0.85 overlap = ~3.9L; 22.4 + 3.9 = ~26.3L signed; × 87% collection = **~22.9L expected cash**.

**Budget:** ₹80K = 10 (cash engine) + 10 (warm) + 20 (creator) + 25 (inbound) + 15 (cold pilot). Cost per ₹1 of cash against ₹1.5L outreach budget: 0.084 base, 0.054 stretch.

**Pace line (weeks from 20 Jan):** 2 / 10 / 18 / 23 / 25 deals at weeks 4 / 6 / 8 / 10 / 11.

**In-app projection:** expected final = signed + Σ(open proposed value × stage probability); expected cash = expected final × collection %.

## 4. Prioritization framework

Score = risk-adjusted contribution ÷ cost, then overridden for pool size and dependencies. Ranking: cash engine (multiplier, cheapest) → warm intros → creator referrals → inbound form → gated cold-to-referral pilot. Rejected: mass cold email, cold LinkedIn at scale, revival, ₹8-12L title tier, outcome guarantees, broker/agency (reasons and data are on Slide 2).

Scale/change/stop thresholds for each bet and portfolio tripwires are on Slide 3. The app's campaign verdict rule is simpler: SCALE if ≥5 opportunities and ≥40% win rate; STOP if 0 wins on ≥30 brands touched; otherwise CHANGE.

## 5. The product

Single HTML file, no backend.

- **Overview:** KPIs vs goals, funnel with weakest step flagged, auto-diagnosis, collection slider.
- **Campaigns:** scorecard, editable budgets, cost per deal, verdicts.
- **Pipeline:** change any opportunity's stage and every metric recalculates.
- **Tasks:** add/complete/delete, owners, due dates, overdue flags.
- **Growth Copilot:** calls tools that read live app state (`get_metrics`, `list_opportunities`, `list_tasks`) and `propose_task` (user must click Confirm). It is instructed to label evidence vs assumption and to say when the data can't answer. Because it reads current state, changing the data changes its answers.
- **Persistence:** browser `localStorage`. "Reset to original data" restores the untouched 2025 dataset for testing.

### One complete workflow to demo
1. Overview shows the weakest funnel step and the stop candidates.
2. Ask the Copilot: *"What should we scale, change or stop?"* Follow up: *"If we move the email budget to creator referrals, what happens?"* (it should compute from current numbers and flag that spend-to-conversion response is an assumption).
3. Ask: *"How many attendees will sponsors reach?"* and *"What was our actual cash received?"* Expected: it says the dataset has no attendee or payment data.
4. Ask: *"Create actions for the weakest campaign."* A proposed task card appears; click **Confirm**. It appears in Tasks.
5. In Pipeline, set a negotiating deal to `partner_confirmed`. Overview, Campaigns and the Copilot's next answer reflect the new totals.
6. Reload the page: the task and stage change persist.

### Suggested chatbot tests
Calculation: "What is signed value per ₹ of budget?" · Comparison: "Warm vs inbound win rate?" · Changed data: change stages, then "How many deals are we short of 28?" · Unanswerable: attendee numbers, ROI per sponsor, cash received, causal uplift of sponsors on attendance.

## 6. Setup

**Option A: self-hosted on Netlify (recommended for reviewers).** Folder `campusfest-growth-center/`:
- `public/index.html`: the app (dashboard, pipeline, tasks, Copilot UI, original 2025 data embedded).
- `netlify/functions/chat.js`: serverless function that calls the Anthropic Messages API. The API key stays on the server. It holds the system prompt and tool schemas; the browser executes the tools against live app state, so the Copilot always sees current numbers.
- `netlify.toml`: publishes `public/` and maps `/api/chat` to the function.

Deploy (free plan):
1. `npm i -g netlify-cli`, then `netlify login`.
2. In the folder run `netlify init` (or `netlify deploy --prod` after `netlify sites:create`). Alternatively push the folder to GitHub and import it at app.netlify.com (build command empty, publish directory `public`).
3. Add the key: `netlify env:set ANTHROPIC_API_KEY <your key>` (optional: `ANTHROPIC_MODEL`, default `claude-sonnet-5-5`), then redeploy with `netlify deploy --prod`.
4. Local test: `netlify dev` with a `.env` file (see `.env.example`).

Note: drag-and-drop deploys on Netlify do not run functions; use the CLI or Git. Netlify's default function timeout is about 10 seconds, so a slow model response can fail; retry the question or choose a faster model via `ANTHROPIC_MODEL`.

To use Gemini or another provider, change only the fetch and response shape in `netlify/functions/chat.js`.

**Option B: artifact version.** Open `campusfest_growth_center.html`. The dashboard and tasks work anywhere; the Copilot needs the Claude artifact runtime.

Cost control: the endpoint is public once deployed. Set a spend limit on the API key, and add rate limiting before sharing widely.

## 7. Tools

Claude (analysis, deck, app generation), Python/pandas (data prep), pptxgenjs and LibreOffice (slides to PDF), claude.ai Artifacts (hosting). Free plans only were assumed; confirm the plan you used. Reused: nothing beyond standard libraries. Modified: n/a.

## 8. Verification and known limitations

- Dataset figures were computed in pandas and cross-checked between the funnel, stage and campaign cuts.
- **Not verified end to end by the author of this README:** the live UI interactions and Copilot answers. Test the workflow above before submitting.
- Persistence is per browser, not shared across users or devices.
- The Copilot depends on the artifact runtime; a viewer outside the owner's organization may not get it. Self-host as in section 6 if graders can't use it.
- One synthetic event and small samples: conversion gaps are directional, not significant. Attribution is by originating campaign and is observational.
- Budgets, collection %, stage probabilities and stretch uplifts are assumptions, not observations. No spend or payment data exists, so cost per deal and cash are modeled.
- New campaigns and audiences beyond the dataset (the bets on Slide 2) are proposals with simulated contribution, not sourced results.
