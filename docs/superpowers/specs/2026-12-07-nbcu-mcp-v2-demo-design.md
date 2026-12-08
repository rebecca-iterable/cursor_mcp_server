# NBCU Hosted MCP v2 Demo: Data and Setup Design

**Date:** 2026-12-07
**Demo:** this week (Dec 8–11, 2026), run in Claude against hosted Iterable MCP v2
**Project:** rebecca test project (19767), time zone America/Los_Angeles
**Source guidance:** [[INTERNAL] NBC MCPv2 Demo Thoughts/Guidance](https://docs.google.com/document/d/1qG1V0oA866mKByH6CVkSD9uIy7BulBLaKP7T2bhsb48)

## Goal

Seed project 19767 with NBCU-style data so the two demo segments run live and return clean, predictable answers:

1. Read-only "ops copilot" warm-up (8 min): analytics, journey audits, where-used lookups.
2. Build and stage a tentpole journey in Claude (12 min): journey canvas renders in chat, saved as a draft, never published.

## Constraints

- **No viewership data in Iterable.** Every demo field holds an opaque code. No titles watched, watch history, or anything that could read as viewing data (VPPA).
- **Coded naming.** NBCU names lists and fields with internal codes ("list 12"). We use a plausible coded scheme with an `NBX` prefix so it's filterable in a shared project and easy to swap for NBCU's real codes later.
- **Push-centric.** Template preview and proof at GA is email only. Show email preview as "what's coming for content." Never imply push preview.
- **Human in control.** The tentpole journey is staged as a draft. Nothing in segment 2 is published or sent.
- **Shared project.** 19767 also holds Nextdoor, Rakuten, Carvana, and Treat Map demo assets. Every prompt is scoped by the `NBX` prefix so answers don't pull in other brands.

## Data model

### Lists (static)

| List | Role in demo |
|---|---|
| `NBX_L12` | Hero list ("list 12"). Entry list for J01, suppression for J03. |
| `NBX_L07` | Push audience for the analytics blasts. Contains Rebecca's device user. |
| `NBX_L19` | Entry list for J06. |
| `NBX_L23` | Unused by any journey. Shows the audit correctly returns "not used." |

### User profile fields

| Field | Values | Notes |
|---|---|---|
| `nbx_seg_c07` | `C01`–`C09` | Segment code. Referenced by J02 and J06. |
| `nbx_tier` | `A1`–`A4` | Audience tier. Branch in J04. |
| `nbx_rec_slot` | `B7`, `B3`, ... | Reserved for the later data-decisioning session (mock recommendation service returns a coded slot). Not used in this demo's journeys. |

### Seed users

- ~40 profiles, `nbx.demo+001@example.com` … `+040`, with the three fields populated and spread across the lists.
- `example.com` is reserved, so no real inbox exists. Seed users have no push token, so push steps skip them.
- Rebecca's device profile (email/userId TBD) is added to `NBX_L07` and `NBX_L12` and given field values so it receives the real push sends.

## Segment 1 assets

### Journeys

| Journey | Entry / logic | Steps | State |
|---|---|---|---|
| `NBX_J01 SNF Kickoff Reminder` | Enters on `NBX_L12` subscribe | push → wait → push | Active |
| `NBX_J02 Premiere Week` | Filter `nbx_seg_c07` in `C03,C07` | push → in-app | Active |
| `NBX_J03 Lapsed Reactivation` | Suppression list `NBX_L12` | push → wait 3d → push | Inactive |
| `NBX_J04 World Cup Alerts` | Branch on `nbx_tier` (A1/A2 vs A3/A4) | push per branch | Inactive |
| `NBX_J05 Onboarding Push Series` | API trigger, no list or field | push × 3 | Active |
| `NBX_J06 Olympics Recap` | Enters on `NBX_L19`, filter `nbx_seg_c07` | push → in-app | Active |

Expected audit answers:
- "Which journeys use `NBX_L12`? Flag inactive." → J01 (active, entry) and J03 (inactive, suppression).
- "Audit active journeys that reference `nbx_seg_c07`." → J02 and J06.
- "Where is `NBX_L23` used?" → nowhere.

### Push blast campaigns (real sends, low volume)

Four blasts to `NBX_L07`, sent Dec 7–8 so they fall inside "the last 7 days" on any demo day this week:

| Campaign | Message (no viewing data) |
|---|---|
| `NBX_P_SNF_1207` | Sunday Night Football kicks off at 8:20 ET. |
| `NBX_P_VOICE_1207` | The Voice: live playoffs tonight. |
| `NBX_P_SNL_1207` | New SNL this Saturday. |
| `NBX_P_WC_1208` | World Cup draw recap is up. |

- Rebecca taps some notifications and ignores others, so open rates vary across campaigns (e.g., 100% vs 0%). Present it as the capability running on real data, not as benchmarks.
- The demo prompt says "last 7 days" instead of "last week," because last week (Nov 30 – Dec 6) has no NBX sends.

## Segment 2 assets (pre-built for the live build)

| Asset | Type | Purpose |
|---|---|---|
| `NBX_T_T24_PUSH` | Push template | T-24h reminder. Referenced by the live-built journey. |
| `NBX_T_APPOPEN_INAPP` | In-app template (In-App Marketing, 125023) | Shows on app open. |
| `NBX_T_FOLLOWUP_PUSH` | Push template | Follow-up to non-openers. |
| `NBX_T_CONTENT_EMAIL` | Email template | Preview + proof to Rebecca only. "What's coming for content." |

Live prompt (Claude): "Build a journey for the `NBX` fall premiere launch: push at T-24h using `NBX_T_T24_PUSH`, in-app on app open using `NBX_T_APPOPEN_INAPP`, then a follow-up push with `NBX_T_FOLLOWUP_PUSH` to anyone who didn't open the first push. Entry list `NBX_L12`. Save it as a draft. Don't publish." The canvas renders in chat. The journey stays a draft.

## How it gets built

| Item | Tool |
|---|---|
| Lists, seed users, field values, list membership | REST API via `user-iterable` (key already targets 19767) |
| Push, in-app, email templates | REST API (`upsert_*_template`) |
| Push blasts | REST API (`create_blast_campaign`, send now), to `NBX_L07` only |
| Journeys J01–J06 | Nova creates drafts; Rebecca publishes in the UI, then turns off J03 and J04 (~5 min) |

Order matters: add users to lists **before** publishing journeys, so publishing doesn't trigger list-entry journeys on the seed data.

## Deliverable: run-of-show doc

`docs/nbcu_mcp_v2_demo.md`, in the style of `docs/treatmap_demo_prompt.md`:
- Claude setup (hosted MCP connected to 19767), a pre-demo checklist, and a dry run.
- Segment 1: three prompts with their expected answers, plus the WHOOP "find all journeys with this attribute" proof point.
- Segment 2: the build prompt, preview and proof framing, and the "staged, not published" talk track.
- Guardrail lines to say out loud: no viewing data; push preview isn't at GA; a human publishes.
- Reset/cleanup: archive the `NBX_*` campaigns and the draft journey after the demo.

## Out of scope

- The data-decisioning session (Journey Live Data and the mock recommendation service returning `rec_slot`). That's a separate follow-up meeting.
- An illustrative NBCU-scale dataset.
- Any change to non-`NBX` assets in 19767.

## Open items

- Rebecca's device profile email or userId (mobile app 25880) and confirmation that it's receiving pushes.
