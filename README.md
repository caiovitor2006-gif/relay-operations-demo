# Relay · Operations workspace

[**Open the interactive demo**](https://relay-ops-demo-cv.greatgame256.chatgpt.site/) · [Download the offline version](https://github.com/caiovitor2006-gif/relay-operations-demo/archive/refs/heads/main.zip)

I built Relay to explore a question from Massive’s Business Operations Associate posting. How could one person keep track of overdue invoices, partner reviews, supplier quotes and sales corrections without repeatedly pulling leadership into routine follow-ups?

My first priority would be collections. Every overdue invoice should have an owner, a next action and a clear reason to pause reminders. A customer promising to pay is a good test of that rule.

**Independent case study.** I used public descriptions of the role and partner program. All customer records, dollar amounts, quotes, business rules and timelines are fictional. This project has no affiliation with Massive.

## Try it in 90 seconds

1. **Run daily check** prepares four drafts and puts one disputed invoice on hold. Click **Run again**. Zero duplicate drafts should appear.
2. Open **Orbit Atlas** and choose **Review sample reply**. A scripted AI suggestion misreads payment approval as proof of receipt. Select **Log promise and recheck Sep 26**. The invoice stays open and the balance remains $18,240.
3. Reopen **Orbit Atlas**. Assume Finance has now matched the payment. Choose **Record payment** and **Confirm payment**. The balance falls to $11,760. **Activity log** shows both decisions.
4. Open **Germany**. A $1,900 quote misses the three-day deadline. The least expensive eligible quote costs $2,100. Save the recommendation.
5. Use **Reset demo** to restore the initial 12 cases. On a small screen, use the menu at the top left.

## Four decisions in one queue

| Workflow | Example | Control |
| --- | --- | --- |
| Collections | Vale Metric disputes a missing credit | Hold the reminder and route the invoice to Finance |
| SDK partners | Pinewave Studio needs a consent review | Verify all four evidence checks before approving launch |
| ISP capacity | Compare delivery time and monthly IP cost | Exclude late quotes and save a recommendation for review |
| Sales data | A $24,000 annual quote was entered as monthly revenue | Compare the source and approve a correction to $2,000 per month |

The overview, filtered CSV exports and daily brief reflect current records. The chart uses fictional historical balances and a recalculated final point. The scenario is fixed on September 24, 2026 so it can be repeated.

## What I would validate with the team

I would walk through recent invoices with Finance, identify the authoritative payment record and agree on who owns each exception. I would then run a read-only pilot alongside the current workflow and compare the results before enabling any external actions.

- **Coverage** — share of overdue invoices with a named owner and next action.
- **Reliability** — duplicate or incorrect reminders per 100 overdue invoices.
- **Responsiveness** — time from a dispute to review by the right owner.

These are proposed measurements. The demo makes no claims about real savings or collection performance.

## Run locally

Download the ZIP, extract it and open `dist/index.html` in a browser. No installation, account, API key or build step is required.

For the automated checks, use Node.js 20 or later from the repository root.

```sh
node --test model.test.js
```

- [Business rules and sample records](dist/model.js)
- [Dashboard and interaction logic](dist/app.js)
- [Automated checks](model.test.js)

I used AI-assisted development to build this prototype. Templates and deterministic rules power the demo. The AI review exercise is scripted, and all actions are local simulations. There is no model endpoint, live billing system, outgoing email or purchase integration. This browser stores changes when local storage is available. Use fictional information only.

## Public sources

- [Massive · Business Operations Associate](https://www.joinmassive.com/careers/business-operations-associate)
- [Massive · SDK partner program](https://www.joinmassive.com/getpaid)
- [Massive · Launch checklist](https://www.joinmassive.com/launch-checklist)

