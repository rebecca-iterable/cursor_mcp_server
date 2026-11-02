# Treat Map 2025: Journey Performance Analysis & Holiday Recommendations

> **ILLUSTRATIVE SAMPLE DATA.** Synthetic numbers shaped to Nextdoor's scale for an internal MCP demo. Not Nextdoor production metrics. Regenerate with `node scripts/generate-treatmap-sample.js`.

**Journey:** Treat Map 2025 - Neighborhood Treat Map (journey `3100417`, 6 journey-linked email campaigns)
**Data:** `treatmap_2025_sample_journey_metrics.csv` (270 rows: campaign x country x segment x advertiser status)
**Volume:** 126.8M sends (4.8M to businesses, 121.9M to neighbors) across US, CA, GB, AU, NL

---

## 1. Performance by journey step

| Journey step | Audience | Sends | Open rate | Click rate | Conversion | Conv. / 1k delivered | Unsub rate |
|---|---|---|---|---|---|---|---|
| B1 Add Your Business (17 days out) | Business | 2.41M | 29.2% | 5.83% | Pin added | 12.2 | 0.23% |
| B2 Reminder, no pin yet (10 days out) | Business | 1.73M | 25.1% | 4.58% | Pin added | 8.3 | 0.26% |
| B3 Boost Your Pin (7 days out) | Business | 0.67M | 27.2% | 3.79% | Quick Create Ad bought | 2.9 | 0.20% |
| N1 Add Your House (14 days out) | Neighbor | 40.4M | 23.2% | 3.51% | Pin added | 4.4 | 0.22% |
| N2 Map Is Live (6 days out) | Neighbor | 41.0M | 31.1% | 6.61% | Map viewed | **41.9** | **0.17%** |
| N3 Halloween Night Reminder (day of) | Neighbor | 40.6M | **33.3%** | 4.86% | Map viewed | 25.3 | **0.59%** |

**What this says**
- **"Map Is Live" carried the program.** It had the highest click rate and conversions, and the lowest unsubscribe rate. Neighbors respond to "here's something useful," not "do a task for us" (Add Your House converts at a tenth of the rate).
- **The day-of reminder gets opens but is costly.** It had the highest open rate, but its unsubscribe rate was 3.5 times that of Map Is Live, and click-to-open fell from 21.3% to 14.6%. People open it out of urgency, but it adds little new.
- **The business reminder earned its spot.** It added 14.1K more pins (about 49% on top of the invite) at a similar unsubscribe rate.

## 2. Audience insights

**Businesses: category matters more than anything else**

| Business category | Open rate | Click rate | Pins / 1k delivered |
|---|---|---|---|
| Food & Bakery | 35.1% | 8.14% | 16.3 |
| Retail | 32.4% | 7.02% | 13.9 |
| Pet Services | 29.5% | 5.59% | 10.9 |
| Health & Fitness | 25.2% | 4.36% | 8.8 |
| Home Services | 20.6% | 2.95% | 5.9 |

Home Services is 35% of the business audience, but it converts at about a third of Food & Bakery's rate. Halloween foot traffic isn't relevant to a plumber.

**Businesses: lapsed advertisers are the best upsell target**

| Advertiser status | Boost click → ad purchase |
|---|---|
| Lapsed | **12.5%** |
| Active | 6.7% |
| Never advertised | 3.9% |

A seasonal moment gives lapsed advertisers a reason to come back. Ad purchases per click were nearly double those of currently active advertisers.

**Neighbors: households with kids drive engagement; dormant users drive unsubscribes**

| Neighbor segment | Open rate | Click rate | Unsub rate (all) | Unsub rate (night-of) |
|---|---|---|---|---|
| Household with kids | 37.9% | 8.14% | 0.22% | 0.36% |
| Household, no kids | 26.7% | 3.90% | 0.23% | 0.38% |
| Dormant (90+ days) | 20.2% | 2.24% | 0.70% | **1.45%** |

Dormant users are 20% of neighbor sends but account for about 43% of unsubscribes. The night-of email to dormant users is the single most expensive send in the program.

**Countries: Halloween is mainly a US/Canada holiday**

| Country | Open rate | Click rate | Unsub rate |
|---|---|---|---|
| US | 30.6% | 5.46% | 0.29% |
| CA | 29.8% | 5.05% | 0.30% |
| GB | 23.2% | 3.19% | 0.47% |
| AU | 19.8% | 2.19% | 0.48% |
| NL | 18.6% | 2.00% | 0.48% |

Outside the US and Canada, click rates were 40-65% lower and unsubscribe rates about 60% higher.

**Channel: business clicks land outside the app**
Only 44% of business clicks opened in the app, compared with 61% of neighbor clicks. Business clicks end up in mobile web, where conversion is lower. This matches the `nextdoor.com/create-business` deep-link issue raised in Slack.

---

## 3. Recommendations for the November–December holiday campaigns

1. **Lead with a utility email.** Make the "Map Is Live" equivalent the main holiday send: for example, "Your neighborhood's holiday lights map is live" or "Shop-local gift guide for {{neighborhood}}." Send fewer "please contribute" asks to neighbors.
2. **Pick holiday hooks for each business category instead of one invite.** Food & Bakery and Retail get "holiday orders / Small Business Saturday." Home Services gets "holiday lights install / guest-ready cleaning" (their own seasonal demand), not a shop-local message that doesn't apply to them. Use a Catalog or per-category snippets so this stays one journey.
3. **Target lapsed advertisers with the Quick Create Ad upsell first.** Send the "Boost your holiday listing" step to lapsed advertisers before active ones, and remove or soften it for businesses that have never advertised.
4. **Suppress or reduce dormant neighbors on last-minute sends.** Exclude users inactive 90+ days from day-of or deadline emails, or send them a single lighter re-engagement touch. Frequency Decisioning handles this automatically as engagement history builds up.
5. **Localize by country instead of sending one global holiday.** US and Canada get Thanksgiving, Small Business Saturday, and December holidays. GB and AU get Christmas and Boxing Day; AU messaging should be summer-season. NL gets Sinterklaas (Dec 5). Don't send US-centric holiday content to the other countries.
6. **Keep the "no action yet → reminder" branch.** It added about 49% more business conversions in Treat Map, so reuse the same journey structure for the holiday business flow.
7. **Fix business deep links before the holiday push.** If business clicks opened in the app at the neighbor rate (61% instead of 44%), more of them would land where conversion is highest.
8. **Use Send Time Decisioning on the large neighbor sends.** The holiday utility emails are the same kind of high-volume burst as Treat Map, so send time is an easy improvement that doesn't touch content.

**What to watch:** unique clicks and downstream conversions (pins, listings, ad purchases) as success metrics, with unsubscribe and complaint rates by segment and country as guardrails.

---

## Demo prompts (to run live via MCP)

- "List the campaigns in the Treat Map journey and pull their metrics for Oct 1–Nov 5."
- "Which journey step had the best conversions per 1,000 delivered, and which had the worst unsubscribe rate?"
- "Break down business performance by category and advertiser status."
- "Based on this, recommend how to structure our November and December holiday journey."
