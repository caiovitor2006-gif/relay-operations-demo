# Relay V2 · Network operations

[**Open the interactive case**](https://relay-ops-demo-cv.greatgame256.chatgpt.site/?v=2.1) · [Download for offline use](https://github.com/caiovitor2006-gif/relay-operations-demo/archive/refs/heads/main.zip) · [Browse V1](https://github.com/caiovitor2006-gif/relay-operations-demo/tree/806de3ca0af0b2283c7e509d76410ea4ca460e10)

**Can we launch a customer on October 1 and bill them correctly?** Relay follows a fictional US expansion from the first capacity request to the final bank receipt. You make the decisions for one contract across Procurement, Partnerships and Finance.

I built this independent case study with AI-assisted development after reading Massive’s public Business Operations Associate posting. The companies, contract terms, product mix, prices, forecasts, team responsibilities, controls and timelines are invented. The demo has no affiliation with Massive.

## Where I would start

I would trace one signed order from Sales through procurement and delivery acceptance. A forecast can inform negotiations, but I would keep unconfirmed opportunities out of the purchasing commitment. I would also check what evidence the team requires before treating a supplier delivery as available.

The case turns that idea into a working example. Every handoff changes which actions are available next, and every accepted decision leaves a record.

## Try it in 3–5 minutes

Select **Review capacity** or use **Demo guide**. Open **Reset demo** to replay the case. On narrow screens the menu is in the top left.

### 1 · Buy enough usable US ISP capacity

Atlas Finch needs 15,000 new US allocations. The existing pool has 50,000 IPs, 42,000 committed and a default reserve of 5,000. The launch gap is **12,000 IPs**.

- Toggle signed, probability-weighted and maximum demand. The 90-day outlook includes possible new deals. Only signed demand and the reserve determine this order.
- Change the reserve and compare prices, expected acceptance rates and lead times. Quotes use lots of 100 IPs. The cheapest eligible unit price produces a higher monthly bill once failed units are included.
- Approve a simulated order, test delivery and request warranty replacement. With the default quote, 11,800 usable IPs arrive against a commitment of 12,000. Only verified units count.

### 2 · Review the SDK partner before launch

Pinewave Studio's opt-in rate falls from 40% to 12% after an update. A rate change is a reason to investigate. The screen evidence establishes what needs to be fixed.

- Compare the old and revised disclosures, log a follow-up and verify withdrawal evidence.
- The demo excludes the partner from the eligible pool pending approval. This checkpoint tracks participating devices separately from ISP inventory and billed GB.
- Approve the revised build. Both capacity requirements must be met before activation. Advancing through October also records a simulated monthly follow-up.

### 3 · Reconcile the bill and match the payment

- Load the October usage report, compare it with the September ledger and enter the supported carryover. The original draft mistakenly charges for 1,500 GB.
- Issue the corrected invoice and review the customer reply. A scripted AI suggestion mistakes an approved transfer for a settled invoice.
- Log the promise and match the receipt by account, reference and amount. One decoy has the correct customer and amount but a different invoice number.
- Open **Activity log** and export the CSV to review the decisions in order.

<details>
<summary>Expected results for the default run</summary>

| Check | Expected result |
| --- | --- |
| Weighted 90-day demand, including reserve | 72,000 IPs |
| Order | Northline IP, 12,500 gross at $0.41, $5,125 per month |
| Verified US capacity after replacement | 62,000 IPs |
| Residential capacity after partner review | 242,000 + 173,400 = 415,400 eligible devices |
| October allowance | 10,000 GB + 2,000 GB from CR-208 |
| October usage | 11,500 GB |
| Corrected invoice | $27,000 ISP + $30,000 residential = $57,000 |
| Unsupported charge removed | $61,500 − $57,000 = $4,500 |
| Receipt | TX-918 against INV-204 |
| Closed case | $0 outstanding, 17 log entries with default choices |

These are scenario outputs. They do not measure real savings, partner performance or collection rates.

</details>

## Running and testing

Extract the ZIP and open `dist/index.html`. The app uses plain HTML, CSS and JavaScript with no build step or external runtime dependencies. The scenario starts on September 17, 2026 and advances when you act. Each browser stores its own progress when local storage is available.

Run the business-rule checks from the repository root with Node.js 20 or newer.

```sh
node --test model.test.js
```

[Scenario and rules](dist/v2/model.js) · [Interface](dist/v2/app.js) · [Tests](model.test.js)

All actions are simulated locally. No live AI model, customer data, purchase, email, billing or banking system is connected. The local log is a walkthrough aid. A production pilot would need authoritative records, role-based approvals, access controls and durable event history. I would first compare proposed orders and billing exceptions with actual team decisions in a read-only pilot.

## Public background

- [Massive · Business Operations Associate](https://www.joinmassive.com/careers/business-operations-associate)
- [Massive · US ISP proxies](https://www.joinmassive.com/isp-proxies)
- [Massive · SDK partner program](https://www.joinmassive.com/getpaid)
- [Massive · Partner launch checklist](https://www.joinmassive.com/launch-checklist)
- [Massive · Plans and bandwidth rollover](https://www.joinmassive.com/)
