# NBCU Hosted MCP v2 Demo: Data and Setup Design

**Date:** 2026-12-07
**Demo:** this week (Dec 8–11, 2026), run in Cursor against the hosted Iterable MCP v2 ("Iterable Production" server in `.cursor/mcp.json`)
**Project:** rebecca test project (19767), time zone America/Los_Angeles
**Source guidance:** [[INTERNAL] NBC MCPv2 Demo Thoughts/Guidance](https://docs.google.com/document/d/1qG1V0oA866mKByH6CVkSD9uIy7BulBLaKP7T2bhsb48)

## Goal

Seed project 19767 with NBCU-style data so the two demo segments run live and return clean, predictable answers:

1. Read-only "ops copilot" warm-up (8 min): analytics, journey audits, where-used lookups.
2. Build and stage a tentpole journey from one prompt in Cursor (12 min): journey canvas shown in chat, saved as a draft, never published.

## Constraints

- **No viewership data in Iterable.** Every demo field holds an opaque code. No titles watched, watch history, or anything that could read as viewing data (VPPA).
- **Coded naming, one casing.** Every name we create is UPPERCASE snake case with an `NBX_` prefix: lists, fields, journeys, campaigns, templates, and field values. The only exception is email addresses, which Iterable stores in lowercase. The prefix keeps NBX assets filterable in a shared project, and the codes are easy to swap for NBCU's real ones later.
- **Push-centric.** Template preview and proof at GA is email only. Show email preview as "what's coming for content." Never imply push preview.
- **Human in control.** The tentpole journey is staged as a draft. Nothing in segment 2 is published or sent.
- **Shared project.** 19767 also holds Nextdoor, Rakuten, Carvana, and Treat Map demo assets. Every prompt is scoped by the `NBX_` prefix so answers don't pull in other brands.

## Naming reference

| Asset | Pattern | Examples |
|---|---|---|
| List | `NBX_L##` | `NBX_L12` |
| User field | `NBX_<NAME>` | `NBX_SEG`, `NBX_TIER` |
| Field value | `<LETTER>##` | `C07`, `A2`, `B7` |
| Journey | `NBX_J##_<NAME>` | `NBX_J01_SNF_KICKOFF` |
| Push blast campaign | `NBX_P_<SHOW>_<MMDD>` | `NBX_P_SNF_1207` |
| Template | `NBX_T_<NAME>_<CHANNEL>` | `NBX_T_T24_PUSH` |

## Data model

### Lists (static)

| List | Role in demo |
|---|---|
| `NBX_L12` | Hero list ("list 12"). Entry list for J01, suppression list for J03. |
| `NBX_L07` | Audience for the push blasts. |
| `NBX_L19` | Entry list for J06. |
| `NBX_L23` | Not used by any journey. Shows the audit correctly returns "not used." |

### User profile fields

| Field | Values | Notes |
|---|---|---|
| `NBX_SEG` | `C01`–`C09` | Segment code. Referenced by J02 and J06. |
| `NBX_TIER` | `A1`–`A4` | Audience tier. Branch in J04. |
| `NBX_REC_SLOT` | `B3`, `B7`, ... | Reserved for the later data-decisioning session (mock recommendation service returns a coded slot). Not used in this demo's journeys. |

### Users

- **Device user:** `rebecca@iterable.com`. It has five iOS devices on `com.iterable.rebeccatestapp` (APNS sandbox) with notifications enabled, so the real push sends reach those phones. It gets `NBX_SEG=C07`, `NBX_TIER=A1`, `NBX_REC_SLOT=B7` and joins `NBX_L07` and `NBX_L12`. Existing fields on the profile are left alone.
- **Seed users:** 40 profiles, `nbx.demo+001@example.com` … `+040`, with the three fields filled in and spread across the four lists. `example.com` is reserved, so no real inbox exists. Seed users have no push token, so push steps skip them.

## Segment 1 assets

### Journeys

| Journey | Entry / logic | Steps | State |
|---|---|---|---|
| `NBX_J01_SNF_KICKOFF` | Enters on `NBX_L12` subscribe | push → wait → push | Active |
| `NBX_J02_PREMIERE_WEEK` | Filter `NBX_SEG` in `C03`, `C07` | push → in-app | Active |
| `NBX_J03_LAPSED_REACTIVATION` | Suppression list `NBX_L12` | push → wait 3d → push | Draft (never published) |
| `NBX_J04_WORLD_CUP_ALERTS` | Branch on `NBX_TIER` (`A1`/`A2` vs `A3`/`A4`) | push per branch | Draft (never published) |
| `NBX_J05_ONBOARDING_SERIES` | API trigger, no list or field | push × 3 | Active |
| `NBX_J06_OLYMPICS_RECAP` | Enters on `NBX_L19`, filter `NBX_SEG` | push → in-app | Active |

Expected audit answers:
- "Which journeys use `NBX_L12`? Flag any that aren't live." → J01 (live, entry) and J03 (draft, suppression).
- "Audit live journeys that reference `NBX_SEG`." → J02 and J06.
- "Where is `NBX_L23` used?" → no journeys or campaign send lists (optional prompt).

Nova can't publish or toggle journeys, so Rebecca published J01, J02, J05 and J06 once in the UI (Dec 8). J03 and J04 stay drafts, which gives the "not live" contrast without turning anything off.

### Push blast campaigns (real sends, low volume)

Four blasts to `NBX_L07`, sent Dec 7–8 so they fall inside "the last 7 days" on any demo day this week:

| Campaign | Message (no viewing data) |
|---|---|
| `NBX_P_SNF_1207` | Sunday Night Football kicks off at 8:20 ET. |
| `NBX_P_VOICE_1207` | The Voice: live playoffs tonight. |
| `NBX_P_SNL_1207` | New SNL this Saturday. |
| `NBX_P_WC_1208` | World Cup draw recap is up. |

- `rebecca@iterable.com` is the only recipient with a device. Iterable counts push sends per device (6 enabled devices), so each campaign shows ~6 sends and 1 unique open: 16.7% for SNF, Voice and SNL, 25% for World Cup (4 devices). Present it as the capability running on real data, not as benchmarks.
- The demo prompt says "last 7 days" instead of "last week," because last week (Nov 30 – Dec 6) has no NBX sends.

## Segment 2 assets (pre-built for the live build)

| Asset | Type | Purpose |
|---|---|---|
| `NBX_T_T24_PUSH` | Push template | T-24h reminder. |
| `NBX_T_APPOPEN_INAPP` | In-app template (In-App Marketing, 125023) | Shows on app open. |
| `NBX_T_FOLLOWUP_PUSH` | Push template | Follow-up to non-openers. |
| `NBX_T_CONTENT_EMAIL` | Email template | Preview + proof to `rebecca@iterable.com` only. "What's coming for content." |

### Live build in Cursor (one prompt)

Run in a new Cursor agent chat in this repo, with the Iterable Production MCP connected:

> Build a journey named `NBX_J07_FALL_PREMIERE_LAUNCH` for the fall premiere launch. Entry list `NBX_L12`. Push at T-24h using `NBX_T_T24_PUSH`, in-app on app open using `NBX_T_APPOPEN_INAPP`, then a follow-up push with `NBX_T_FOLLOWUP_PUSH` to anyone who didn't open the first push. Save it as a draft and show me the journey canvas. Don't publish.

- Nova asks "Proceed? (yes/no)" before creating the draft. That's the human-in-control moment: read the question out, then answer yes.
- The agent then calls `view_journey_canvas` to show the draft.
- The journey stays a draft. Publishing is a human step in the Iterable UI.

### Cursor-specific notes

- **Canvas rendering.** Confirm in the dry run that `view_journey_canvas` shows the canvas inline in Cursor. If it only returns data, have the agent describe the flow and open the journey link in Iterable as the fallback.
- **Workspace rule.** `.cursor/rules/iterable-journey-analysis.mdc` applies in this repo. It shapes segment 1 answers (one table per campaign, unique opens, asks for a date range if missing). The prompts include date ranges so the agent doesn't stop to ask.

## How it gets built

| Item | Tool |
|---|---|
| Lists, seed users, field values, list membership | REST API via `user-iterable` (its key already targets 19767) |
| Push, in-app, email templates | REST API (`upsert_*_template`) |
| Push blasts | REST API (`create_blast_campaign`, send now) to `NBX_L07` only |
| Journeys J01–J06 | Nova creates drafts. Rebecca publishes them in the UI, then turns off J03 and J04 (~5 min). |

Order matters: add users to lists **before** publishing journeys, so publishing doesn't trigger list-entry journeys on the seed data.

## Deliverable: run-of-show doc

`docs/nbcu_mcp_v2_demo.md`, in the style of `docs/treatmap_demo_prompt.md`:
- Cursor setup (MCP connected to 19767), a pre-demo checklist, and a dry run.
- Segment 1: three prompts with their expected answers, plus the WHOOP "find all journeys with this attribute" proof point.
- Segment 2: the one-prompt build, preview and proof framing, and the "staged, not published" talk track.
- Guardrail lines to say out loud: no viewing data; push preview isn't at GA; a human publishes.
- Reset/cleanup: archive the `NBX_P_*` campaigns and delete the `NBX_J07` draft after the demo, so the live build can be rerun.

## Out of scope

- The data-decisioning session (Journey Live Data and the mock recommendation service returning `NBX_REC_SLOT`). That's a separate follow-up meeting.
- An illustrative NBCU-scale dataset.
- Any change to non-`NBX` assets in 19767, other than adding the three `NBX_` fields and two list memberships to `rebecca@iterable.com`.

## Pre-demo checks

- A test push to `rebecca@iterable.com` arrives on the phone you'll demo with (confirms mobile app 25880 is `com.iterable.rebeccatestapp`).
- The profile's custom `groupType: "Global Test Group"` field doesn't exclude it from campaign sends.
