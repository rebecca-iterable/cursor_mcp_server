# NBCU Hosted MCP v2 Demo: Run of Show

Project **rebecca test project (19767)**, Pacific time. Everything created for this demo uses the `NBX_` prefix in UPPERCASE. No viewing data is stored anywhere: fields hold opaque codes (`C07`, `A1`, `B7`). IDs are in `data/nbcu_demo/ids.json`.

## Before the demo

- [ ] Cursor: open this repo. In MCP settings, sign in to both project 19767 connections from `.cursor/mcp.json`:
  - **Iterable Production (read-only)** uses `access=read`. It's for part 1, and it can't change or send anything.
  - **Iterable Production** uses the default full access. It's for part 2: it builds the journey and sends the proof.
  - Turn off `iterable-mcp-v2`. It's Iterable's internal endpoint (`boss.prd-itbl.co`, VPN only), not what customers use.
- [ ] Start a fresh agent chat for part 1 and another for part 2. In the part 1 chat, turn off **Iterable Production** so only the read-only connection is available. In the part 2 chat, turn it back on.
- [ ] Phone: notifications on for the Iterable test app (`com.iterable.rebeccatestapp`).
- [ ] Iterable UI open in a tab on the journeys list, filtered to `NBX_`.
- [ ] Archive every `NBX_J07_FALL_PREMIERE_LAUNCH` draft in the UI first (Nova can't delete journeys). If one exists, Nova edits it in place instead of building a new one, and it skips the "Proceed? (yes/no)" step. Dry-run drafts to archive: Production 3036428; Sandbox 3036401, 3036422, 3036430.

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

Open with: "Everything in this part is read-only, it only uses your coded names, and it never touches viewing data. Read-only isn't just a promise in the prompt. This connection is set to `access=read`, so Iterable won't let it change anything. You choose the access level for each connection, on top of your existing Iterable roles."

### Prompt 1: push performance

```text
Read-only. Summarize push performance for campaigns whose names start with NBX_P_ sent in the last 7 days, Pacific time: sends, delivered, unique opens, and unique open rate per campaign. Chart unique open rate by campaign.
```

Expected (dry run Dec 8): four campaigns. SNF, Voice and SNL: 6 sends, 1 unique open, 16.7%. World Cup: 4 sends, 1 unique open, 25%. Nova adds that the volume is too low (22 sends, 4 opens) for the open rates to mean much. Use that: "It told me the rates aren't meaningful instead of picking a winner. On your volume, it only calls out differences that are real."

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
Build a draft journey named NBX_J07_FALL_PREMIERE_LAUNCH for the fall premiere launch. First look up the IDs of static list NBX_L12, push templates NBX_T_T24_PUSH and NBX_T_FOLLOWUP_PUSH, and in-app template NBX_T_APPOPEN_INAPP in this project, and use those IDs. Steps, with these exact names: 1. NBX_J07_ENTRY: list-subscribe trigger on NBX_L12 (the list is loaded 24 hours before the premiere). 2. NBX_J07_T24_PUSH: send NBX_T_T24_PUSH right away. 3. NBX_J07_APPOPEN_INAPP: send NBX_T_APPOPEN_INAPP; it shows the next time the user opens the app. 4. NBX_J07_WAIT_4H: wait 4 hours. 5. NBX_J07_OPENED_CHECK: Yes/No filter on the system event pushOpen (event type pushOpen, not a custom event) whose campaignId equals the campaign ID of NBX_J07_T24_PUSH (its campaign ID, not its node ID). 6. NBX_J07_FOLLOWUP_PUSH: on the No branch only, send NBX_T_FOLLOWUP_PUSH. Save it as a draft, check that it passes validation, and show me the journey canvas. Don't publish.
```

The same prompt works in Sandbox (33820) and Production (19767) because it looks up IDs by name. Each wording choice fixes something an earlier dry run got wrong:

- Without the ID lookup, Nova used a custom event as the trigger and attached no templates.
- Without "campaign ID, not node ID", the open check compared against the step's node ID.
- Without "system event pushOpen, not a custom event", Production built the open check on a custom event. It passed validation, but everyone would have gotten the follow-up.

Iterable has no "send 24 hours before" step, so the prompt has the list loaded 24 hours ahead instead.

- Nova first lists the IDs it found and the plan, ending "Proceed? (yes/no)". **Read it out**: "It looks up your assets by name, tells me exactly what it will create, and waits for me." Answer `yes`.
- The agent then shows the journey with `view_journey_canvas`. Point at the canvas audit: it passes validation, and it flags one warning (the in-app step right after the push with no delay). That's intended, since the in-app only shows on the next app open, and it's a good example of the canvas checking the build.
- Before calling it done, check on the canvas that `NBX_J07_OPENED_CHECK` filters on `pushOpen` with the campaign ID of `NBX_J07_T24_PUSH`. Nova's text summary has been wrong about this before.
- If the canvas doesn't render inline in Cursor, open the journey link the agent returns. It lands on the draft in Iterable.

### Prompt 6: preview what's coming for content

```text
Show me a preview of the email template NBX_T_CONTENT_EMAIL (template 28782622), then send a proof to my own Iterable address.
```

Dry run Dec 8:

- **Preview** works on the Iterable Production connection. It shows subject "Your fall premiere lineup", from "NBX Demo", and preheader "New episodes all week."
- **The proof failed** when the Production connection used `access=write`, because that setting blocks sending. It sent fine through a connection with full access.
- **The fix is in place:** the Iterable Production connection now uses the default full access. On Dec 8 it sent the proof with `send_proof`.
- **Nova doesn't send proofs.** Asked to send one, it says it has no tool for it. The proof comes from the connection's own `send_proof` tool, which the Cursor agent calls directly. If the agent asks Nova instead and gets "no tool", tell it: "use the send_proof tool".
- **Ask for "my own Iterable address", not a named email.** `send_proof` only sends to yourself or to an internal list. A named address opens the send-proof dialog instead.
- **If asked "can it send?":** it can send proofs and schedule one-time blasts, and Nova asks before any send. It can't send a campaign immediately, activate a triggered campaign, or publish a journey.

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
- Iterable adds "suppression list test" (8111722) to new journey triggers. It was removed from J01–J06. It does show up on the J07 trigger in Production (not in Sandbox). Leave it and explain it if asked.
- Recommended flow for a real build: run prompt 5 in Sandbox, check the canvas, then run the same prompt in Production. Copying a journey across projects is UI-only ("Make a copy"). Sandbox in-app needed its own message type (201309).
- Templates must have `en-US` content or pushes to `en-US` profiles are skipped (`LocaleMismatch`). All `NBX_T_` templates have it.

## After the demo

- Archive the `NBX_J07_FALL_PREMIERE_LAUNCH` draft.
- Optional cleanup: turn off J01, J02, J05 and J06, archive all `NBX_` journeys and the `NBX_P_` campaigns.
