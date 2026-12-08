# NBCU Hosted MCP v2 Demo: Run of Show

Project **rebecca test project (19767)**, Pacific time. Everything created for this demo uses the `NBX_` prefix in UPPERCASE. No viewing data is stored anywhere: fields hold opaque codes (`C07`, `A1`, `B7`). IDs are in `data/nbcu_demo/ids.json`.

## Before the demo

- [ ] Cursor: open this repo. In MCP settings, sign in to **Iterable Production** (project 19767). Its sign-in expired on Dec 8; `iterable-mcp-v2` points at the same project and works as a backup.
- [ ] Start a fresh agent chat for part 1 and another for part 2.
- [ ] Phone: notifications on for the Iterable test app (`com.iterable.rebeccatestapp`).
- [ ] Iterable UI open in a tab on the journeys list, filtered to `NBX_`.
- [ ] If you reran part 2 in a dry run, archive the old `NBX_J07_FALL_PREMIERE_LAUNCH` draft in the UI first (Nova can't delete journeys).

## What's in the project

| Asset | State | Notes |
|---|---|---|
| `NBX_L07`, `NBX_L12`, `NBX_L19`, `NBX_L23` | 11 / 21 / 12 / 8 users | `NBX_L12` is the hero "list 12". `NBX_L23` is unused on purpose. |
| `NBX_SEG`, `NBX_TIER`, `NBX_REC_SLOT` | User fields | Codes only. `NBX_REC_SLOT` is reserved for the data-decisioning follow-up. |
| `NBX_J01_SNF_KICKOFF` (1125722) | Live | Enters on `NBX_L12`. Push, wait 1 day, push. |
| `NBX_J02_PREMIERE_WEEK` (1125724) | Live | API trigger. Filter `NBX_SEG` = `C03`/`C07`. Push, in-app. |
| `NBX_J03_LAPSED_REACTIVATION` (3033281) | Draft | Suppresses `NBX_L12`. Push, wait 3 days, push. |
| `NBX_J04_WORLD_CUP_ALERTS` (3033287) | Draft | Splits on `NBX_TIER`. |
| `NBX_J05_ONBOARDING_SERIES` (1125726) | Live | No list or field. Three pushes. |
| `NBX_J06_OLYMPICS_RECAP` (1125728) | Live | Enters on `NBX_L19`. Filter `NBX_SEG` = `C01`–`C03`. Push, in-app. |
| `NBX_P_SNF_1207`, `NBX_P_VOICE_1207`, `NBX_P_SNL_1207`, `NBX_P_WC_1208` | Sent Dec 7–8 | Real pushes to Rebecca's test phones only. |
| `NBX_T_T24_PUSH`, `NBX_T_APPOPEN_INAPP`, `NBX_T_FOLLOWUP_PUSH`, `NBX_T_CONTENT_EMAIL` | Templates | Building blocks for part 2. |

## Part 1: Read-only ops copilot (8 min)

Open with: "Everything in this part is read-only, it only uses your coded names, and it never touches viewing data."

### Prompt 1: push performance

```text
Read-only. Summarize push performance for campaigns whose names start with NBX_P_ sent in the last 7 days, Pacific time: sends, delivered, unique opens, and unique open rate per campaign. Chart unique open rate by campaign.
```

Expected (dry run Dec 8): four campaigns. SNF, Voice and SNL: 6 sends, 1 unique open, 16.7%. World Cup: 4 sends, 1 unique open, 25%.

Talk track: "This is real Iterable data at test volume. Iterable counts a push send per device, which is why one person shows as six sends. On your project it's the same question at full scale, without anyone building a report."

### Prompt 2: where is list 12 used?

```text
Read-only. Which journeys use list NBX_L12 (as an entry list, filter, or suppression list), including drafts? For each, say how it uses the list and flag any that aren't live.
```

Expected: J01 (live, entry list) and J03 (draft, suppression list, flagged not live). No filter usage.

Talk track: "This is your 'list 12'. Before you change or retire a list, you know every journey that depends on it, including one that's sitting in draft."

### Prompt 3: find every journey using a field

```text
Read-only. Find the live (published and enabled) journeys whose filter, split, or trigger logic references the user profile field NBX_SEG. List only those journeys, and for each summarize the trigger, the NBX_SEG condition, and the message steps.
```

Expected: J02 (API trigger, `NBX_SEG` = `C03` or `C07`, push then in-app) and J06 (enters on `NBX_L19`, `NBX_SEG` = `C01`/`C02`/`C03`, push then in-app). Nothing else.

Talk track: "Find all journeys using this attribute. A lifecycle ops lead at WHOOP reacted strongly to exactly this. J05 is live but doesn't use the field, so it correctly isn't returned."

### Optional prompt 4: is a list safe to retire?

```text
Read-only. Is list NBX_L23 (ID 12155805) referenced by any journey, live or draft, as a trigger, suppression list, or list action, or used as a send list by any campaign?
```

Expected: no journey references and no campaign send-list usage. Nova says it can't fully check campaign suppression-list usage. Only run this if there's time, and say that part out loud.

## Part 2: Build and stage a tentpole journey in Cursor (12 min)

Open with: "Now I'll build a journey from one sentence. It will be staged, not published. A person on your team decides what goes live."

### Prompt 5: build

```text
Build a journey named NBX_J07_FALL_PREMIERE_LAUNCH for the fall premiere launch. Entry: when a user subscribes to list NBX_L12. Send a push at T-24h using template NBX_T_T24_PUSH, then an in-app message using NBX_T_APPOPEN_INAPP that shows on app open, then wait 4 hours and send a follow-up push with NBX_T_FOLLOWUP_PUSH only to people who didn't open the first push. Name every step in UPPERCASE with the NBX_J07_ prefix. Save it as a draft and show me the journey canvas. Don't publish.
```

- Nova replies with a plan ending "Proceed? (yes/no)". **Read it out**: "It tells me exactly what it will create and waits for me." Answer `yes`.
- The agent then shows the journey with `view_journey_canvas`. Point at the canvas audit: whether it's ready to publish, and any warnings.
- If the canvas doesn't render inline in Cursor, open the journey link the agent returns. It lands on the draft in Iterable.

### Prompt 6: preview what's coming for content

```text
Show me a preview of the email template NBX_T_CONTENT_EMAIL, then send a proof to rebecca@iterable.com.
```

Say plainly: "Preview and proof are email at GA. Push preview isn't available yet, so I'm showing email as a preview of where content creation is going."

### Close

- Open the draft in Iterable: it's there, unpublished.
- "The agent can build, check and stage. Publishing is a click by a person, by design."

## Guardrail lines

- No viewing data enters Iterable. Your systems decide; Iterable gets codes, not titles.
- Push preview isn't at GA. Don't imply it.
- Nothing in part 2 is published or sent to an audience.

## Known behavior

- Iterable copies templates into journey-owned versions when a journey step is created. Step titles follow the `NBX_J0#_` pattern, but the underlying campaigns keep Iterable's automatic names ("… campaign from Draft Workflow …"). They can only be renamed in the UI.
- Iterable adds "suppression list test" (8111722) to new journey triggers. It was removed from J01–J06. Check whether it shows up on J07 and mention it if asked.
- Templates must have `en-US` content or pushes to `en-US` profiles are skipped (`LocaleMismatch`). All `NBX_T_` templates have it.

## After the demo

- Archive the `NBX_J07_FALL_PREMIERE_LAUNCH` draft.
- Optional cleanup: turn off J01, J02, J05 and J06, archive all `NBX_` journeys and the `NBX_P_` campaigns.
