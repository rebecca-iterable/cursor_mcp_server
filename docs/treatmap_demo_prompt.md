# Treat Map → Holiday Campaigns: Demo Prompt

## Demo prompt (run in internal project 19767)

Paste into a new Cursor agent chat in this repo, with the Iterable MCP connected:

```text
Analyze our Neighborhood Treat Map program so we can apply the learnings to our November–December holiday campaigns.

1. Find the journey named "[DEMO] TM26 - Neighborhood Treat Map" (journey ID 1095683). To find its email campaigns, list campaigns sorted newest first and keep the ones whose workflowId is 1095683. Show campaign ID, campaign name, and template ID. Get the step order and branch (business vs. neighbor) from view_journey_canvas.
2. Pull campaign metrics for each of those campaigns from Oct 29 00:00 to Nov 5 23:59, 2026, Pacific time: sends, delivered, unique opens, unique clicks, unsubscribes, complaints, bounces, and custom conversions. If a campaign hasn't sent yet, show it as "not yet sent" instead of leaving it blank.
3. This sandbox has seed-list volume only. For this year's TM26 journey at full scale, use metrics/treatmap_sample/treatmap_2026_sample_journey_metrics.csv (same journey and campaign IDs as step 1). For last year's program, use metrics/treatmap_sample/treatmap_2025_sample_journey_metrics.csv. Both have one row per journey step x country x segment x advertiser status, with sends, delivered, unique opens, unique clicks, in-app vs. mobile-web clicks, conversions, unsubscribes, and complaints. Treat both as illustrative data and label them that way. Base all findings and recommendations on 2026. Use 2025 only to show what changed year over year.
4. Compare the 2026 journey steps. Each step has its own conversion event (pin added or map viewed), so compare conversions per 1,000 delivered within each step's own event. Which step had the highest unsubscribe rate (as a % of delivered)? Call out any step where opens are high but clicks or unsubscribes look poor. Then note the biggest changes from 2025, including the 2025 steps (Reminder, Boost upsell, Night-Of) that the 2026 journey dropped.
5. Audience insights from the 2026 data: audience (business vs. neighbor), business category, advertiser status, neighbor segment, country, and the share of clicks that opened in the app vs. mobile web.
6. Recommendations, based on the 2026 results:
   a. How to structure the Nov–Dec holiday journeys (which steps to keep, cut, or reorder; who to suppress; send timing; country localization).
   b. How to apply the same learnings to other community initiatives (Faves, Small Business Saturday, a holiday lights map, spring cleanup, garage sale/block party map).
7. Present the results in one Cursor canvas that a customer can read in about 2 minutes. Use this layout and nothing more:
   - Headline: the 3 most important takeaways, one sentence each.
   - Live journey (label "Live"): the journey flow (trigger, split, email steps, waits), then ONE table with one row per email step: step, campaign name, campaign ID, template ID, sends, unique opens, unique clicks, unsubscribes, status.
   - 2026 performance (label "Illustrative data"): one chart of conversions per 1,000 delivered by step, one chart of unsubscribe rate by step, and at most 2 short callouts, one of which is "What changed since 2025".
   - 2026 audience insights (label "Illustrative data"): at most 4 findings, one or two sentences each with the key number. Add at most one chart, and no full breakdown tables.
   - Holiday recommendations: at most 5, each one line of evidence plus one line of action.
   - Other community initiatives: one table with one row per initiative and a one-sentence recommendation.
   Overall, use no more than 3 tables, 3 charts, and 4 callouts. Use plain, short sentences and leave out anything that doesn't change a recommendation.
8. In the chat reply, include only the canvas link and up to 4 bullet takeaways. Put all details in the canvas. Don't change any campaigns or journeys.
```

## Customer version (what Nextdoor runs on their project)

This is the same prompt with steps 1–3 pointed at their real journeys, plus a 2025 vs. 2026 comparison:

```text
1. Find every journey whose name contains "Treat Map". To find each journey's email campaigns, list campaigns sorted newest first and keep the ones whose workflowId matches the journey. Show campaign ID, campaign name, and template ID, and get the step order and branch from view_journey_canvas. Tell me whether 2025 and 2026 ran as separate journeys or one reused journey.
2. Pull campaign metrics for each campaign for two windows, Oct 1 00:00 – Nov 5 23:59 Pacific in 2025 and in 2026: sends, delivered, unique opens, unique clicks, unsubscribes, complaints, bounces, and custom conversions. If one journey was reused, split by those date windows. Show 2025 vs. 2026 side by side for each step, with the change in open rate, click rate, conversions per 1,000 delivered, and unsubscribe rate (as a % of delivered).
3. For audience breakdowns, use one of these sources and tell me which:
   a. An Iterable export: list the available export data types, then export email send, click, and unsubscribe events for these campaigns, joined to userType, business category, advertiser status, country, and engagement tier (or the closest fields that exist). If the export is too large to analyze here, stop and give me the export file details instead of sampling.
   b. An aggregated table I provide from Databricks, with the same breakdowns.
   Flag any gaps, especially recipients whose profiles were deleted since the send, which leaves their segment fields missing.
```

Steps 4–8 are unchanged: findings and recommendations come from 2026, and 2025 is used only to show what changed. In step 4, drop the demo-specific list of removed steps and just call out any steps that were added or removed between years. In the live journey section of the canvas, show 2025 and 2026 side by side in the same one table.

## Before running the customer version

- **Journey names.** Confirm how the 2025 and 2026 Treat Map journeys are named, or swap in their journey IDs.
- **Conversion events.** Check whether events like a pin added or map viewed are sent with a `campaignId`. If not, custom conversions will show as 0, and the conversions in step 4 need to come from Databricks.
- **Export size.** At about 40M sends per step, raw exports are large. The aggregated Databricks table (option 3b) is usually the faster path.

## Content QA prompt (second demo, read-only)

Dry run on Oct 29: all three TM26 templates passed Handlebars and grammar. Nova checks one template per call; asking for all three in one call timed out.

```text
Read-only content QA for journey 1095683. Check its email templates one at a time.
For each template: run Handlebars, alt text, and grammar validation (brand terms: Nextdoor, Treat Map, Faves). Treat empty alt text on small decorative icons next to a text label as a pass; flag only meaningful images with missing alt text.
Also check that every personalization field has a fallback, that no link is empty or a placeholder, and whether a plain-text version exists.
Give me one pass/fail table (template x check) and a short list of real fixes. Don't change, save, preview with a user, or send anything.
```

- Don't ask for a preview with a user. That saves the user's data as the template's test data.
- Expected findings: all pass except the plain-text version is empty on all three, and the business email's Boost button goes to the generic business.nextdoor.com page.

## Data-schema audit prompt (third demo, read-only)

Dry run on Oct 29: about 420 profile fields, 20 custom events, and 41 catalogs. The profile field list doesn't include event fields, so the agent asks Nova for the custom events separately.

```text
Read-only data-schema audit. List our user profile fields, custom events and their fields, and catalogs.
Flag: (1) custom events with no campaignId, (2) fields that store the same thing under different names, (3) names that differ only by case or style, (4) fields whose data type doesn't match a similar field, (5) test or leftover fields.
Give me the top 10 cleanup items, each with the fields involved and a one-line fix. Read-only.
```

- Lead with the campaignId finding: the sandbox's older custom events don't include it, so they can't be credited to the email that drove them. `treatMapPinAdded` is the contrast: those events were logged with `campaignId`, so they show up as custom conversions on the TM26 emails. It's the same check Nextdoor needs before relying on Treat Map conversion numbers.
- Expected findings in the sandbox: city, postal code, audience type, and business category each stored under several names; `timezone` vs `timeZone` and `showStart` vs `Show Start`; `zip` stored as a number (loses leading zeros); 9 versions of an app-download prediction; leftover test fields like `testZip`.
- Most of the field clutter comes from a shared demo project. Present it as what the audit catches, not as real problems.

## Talk track

- **Steps 1–2 are live.** The agent finds the journey's campaigns and pulls their metrics on screen. This also addresses Nextdoor's request to get email IDs out of a journey.
- **Step 3 is the only demo swap.** Without real volume in a sandbox, sample exports stand in for the ones their project would produce. The 2026 sample uses the same campaign IDs as the live journey, so it reads as this journey at Nextdoor scale. In their project, steps 1–2 also pull last year's journey through the MCP for a year-over-year comparison, and step 3 becomes an Iterable export or their Databricks table joined to profile fields.
- **Steps 4–8 are what the agent actually does with the data.** The analysis, recommendations, and canvas are generated live, not prepared ahead of time.
