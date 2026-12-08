# NBCU Hosted MCP v2 Demo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Seed Iterable project 19767 with NBX-coded lists, users, templates, push sends, and journeys, and write the run-of-show doc, so the NBCU demo runs live in Cursor this week.

**Architecture:** A deterministic generator writes the seed manifest (`data/nbcu_demo/manifest.json`), and a check script enforces the naming rule on it. Iterable objects are created from the manifest through the `user-iterable` REST MCP (lists, users, templates, blasts) and Nova on the `Iterable Production` MCP (journey drafts). IDs returned by Iterable are recorded in `data/nbcu_demo/ids.json` for the run-of-show and cleanup.

**Tech Stack:** Node.js (no new dependencies), `user-iterable` MCP (REST API key for 19767), `project-0-cursor_mcp_server-Iterable Production` MCP (`nova_agent`, `view_journey_canvas`).

## Global Constraints

- Project 19767 only. Time zone America/Los_Angeles.
- Every created name is UPPERCASE snake case with prefix `NBX_`: lists, fields, journeys, campaigns, templates, field values. Only email addresses are lowercase.
- No viewership data: field values are opaque codes (`C##`, `A#`, `B#`). No titles watched or watch history.
- Push sends go to list `NBX_L07` only. The only real recipient is `rebecca@iterable.com`.
- Never publish the live-built `NBX_J07_FALL_PREMIERE_LAUNCH`. Never change non-`NBX` assets, except adding the three `NBX_` fields and the `NBX_L07`/`NBX_L12` memberships to `rebecca@iterable.com`.
- Add users to lists before any journey is published.
- If Nova asks "Proceed? (yes/no)", show the message to Rebecca and wait for her answer.
- Message type IDs: push `105101` (Push Marketing Message), in-app `125023` (In-App Marketing), email `105099` (Marketing Message).

---

### Task 1: Seed manifest generator and naming check

**Files:**
- Create: `scripts/nbcu-demo/build-manifest.js`
- Create: `scripts/nbcu-demo/check-naming.js`
- Create: `data/nbcu_demo/manifest.json` (generated)
- Modify: `package.json` (add two scripts)

**Interfaces:**
- Produces: `data/nbcu_demo/manifest.json` with keys `lists`, `fields`, `users`, `templates`, `blasts`, `journeys` (shapes shown below). `check-naming.js` exits 0 when every name follows the rule, 1 otherwise.

- [ ] **Step 1: Write the failing check**

`scripts/nbcu-demo/check-naming.js`:

```js
#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const NAME = /^NBX_[A-Z0-9]+(_[A-Z0-9]+)*$/;
const VALUE = /^[A-Z][0-9]{1,2}$/;
const EMAIL = /^[a-z0-9.+_-]+@[a-z0-9.-]+$/;

const file = process.argv[2] || path.join(__dirname, '../../data/nbcu_demo/manifest.json');
const m = JSON.parse(fs.readFileSync(file, 'utf8'));
const errors = [];
const expect = (ok, msg) => { if (!ok) errors.push(msg); };

const names = [
  ...m.lists.map((l) => l.name),
  ...m.fields.map((f) => f.name),
  ...m.templates.map((t) => t.name),
  ...m.blasts.map((b) => b.name),
  ...m.journeys.map((j) => j.name),
];
names.forEach((n) => expect(NAME.test(n), `bad name: ${n}`));

m.users.forEach((u) => {
  expect(EMAIL.test(u.email), `bad email: ${u.email}`);
  Object.entries(u.dataFields).forEach(([k, v]) => {
    expect(NAME.test(k), `bad field on ${u.email}: ${k}`);
    expect(VALUE.test(v), `bad value on ${u.email}: ${k}=${v}`);
  });
  u.lists.forEach((l) => expect(m.lists.some((x) => x.name === l), `unknown list on ${u.email}: ${l}`));
});

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`OK: ${names.length} names, ${m.users.length} users`);
```

- [ ] **Step 2: Run it to confirm it fails**

Run: `node scripts/nbcu-demo/check-naming.js`
Expected: FAIL with `ENOENT` (manifest doesn't exist yet).

- [ ] **Step 3: Write the generator**

`scripts/nbcu-demo/build-manifest.js`:

```js
#!/usr/bin/env node
/**
 * Writes data/nbcu_demo/manifest.json: the NBX-coded seed data for the NBCU MCP v2 demo.
 * Deterministic, so reruns produce the same file.
 */
const fs = require('fs');
const path = require('path');

const DEVICE_USER = 'rebecca@iterable.com';
const pad = (n, w = 2) => String(n).padStart(w, '0');

const lists = ['NBX_L07', 'NBX_L12', 'NBX_L19', 'NBX_L23'].map((name) => ({ name }));

const fields = [
  { name: 'NBX_SEG', values: 'C01-C09' },
  { name: 'NBX_TIER', values: 'A1-A4' },
  { name: 'NBX_REC_SLOT', values: 'B1-B9' },
];

function seedLists(i) {
  if (i <= 20) return i % 2 === 0 ? ['NBX_L12', 'NBX_L07'] : ['NBX_L12'];
  if (i <= 32) return ['NBX_L19'];
  return ['NBX_L23'];
}

const users = [
  {
    email: DEVICE_USER,
    dataFields: { NBX_SEG: 'C07', NBX_TIER: 'A1', NBX_REC_SLOT: 'B7' },
    lists: ['NBX_L07', 'NBX_L12'],
  },
];
for (let i = 1; i <= 40; i++) {
  users.push({
    email: `nbx.demo+${pad(i, 3)}@example.com`,
    dataFields: {
      NBX_SEG: `C${pad(((i - 1) % 9) + 1)}`,
      NBX_TIER: `A${((i - 1) % 4) + 1}`,
      NBX_REC_SLOT: `B${(i % 9) + 1}`,
    },
    lists: seedLists(i),
  });
}

const templates = [
  { name: 'NBX_T_SNF_PUSH', channel: 'push', title: 'Sunday Night Football', message: 'Kickoff is at 8:20 ET. Tap to watch live.' },
  { name: 'NBX_T_VOICE_PUSH', channel: 'push', title: 'The Voice', message: 'Live playoffs tonight. Tap to tune in.' },
  { name: 'NBX_T_SNL_PUSH', channel: 'push', title: 'Saturday Night Live', message: 'A new SNL is on this Saturday.' },
  { name: 'NBX_T_WC_PUSH', channel: 'push', title: 'World Cup', message: 'The World Cup draw recap is up.' },
  { name: 'NBX_T_T24_PUSH', channel: 'push', title: 'Premieres tomorrow', message: 'Your fall premiere lands tomorrow. Set a reminder.' },
  { name: 'NBX_T_FOLLOWUP_PUSH', channel: 'push', title: 'Premiering now', message: 'It is on now. Tap to start watching.' },
  { name: 'NBX_T_APPOPEN_INAPP', channel: 'inapp', title: 'Fall premiere week', message: 'New episodes all week. See the lineup.' },
  { name: 'NBX_T_CONTENT_EMAIL', channel: 'email', title: 'Your fall premiere lineup', message: 'New episodes all week. See the lineup.' },
];

const blasts = [
  { name: 'NBX_P_SNF_1207', template: 'NBX_T_SNF_PUSH', list: 'NBX_L07', tap: true },
  { name: 'NBX_P_VOICE_1207', template: 'NBX_T_VOICE_PUSH', list: 'NBX_L07', tap: false },
  { name: 'NBX_P_SNL_1207', template: 'NBX_T_SNL_PUSH', list: 'NBX_L07', tap: true },
  { name: 'NBX_P_WC_1208', template: 'NBX_T_WC_PUSH', list: 'NBX_L07', tap: false },
];

const journeys = [
  { name: 'NBX_J01_SNF_KICKOFF', entry: 'list subscribe NBX_L12', steps: 'push NBX_T_SNF_PUSH, wait 1 day, push NBX_T_FOLLOWUP_PUSH', state: 'active' },
  { name: 'NBX_J02_PREMIERE_WEEK', entry: 'API trigger, filter NBX_SEG in C03,C07', steps: 'push NBX_T_T24_PUSH, in-app NBX_T_APPOPEN_INAPP', state: 'active' },
  { name: 'NBX_J03_LAPSED_REACTIVATION', entry: 'API trigger, suppression list NBX_L12', steps: 'push NBX_T_VOICE_PUSH, wait 3 days, push NBX_T_FOLLOWUP_PUSH', state: 'inactive' },
  { name: 'NBX_J04_WORLD_CUP_ALERTS', entry: 'API trigger, split on NBX_TIER (A1,A2 vs A3,A4)', steps: 'push NBX_T_WC_PUSH on each branch', state: 'inactive' },
  { name: 'NBX_J05_ONBOARDING_SERIES', entry: 'API trigger, no list or field', steps: 'push NBX_T_SNF_PUSH, wait 1 day, push NBX_T_SNL_PUSH, wait 1 day, push NBX_T_VOICE_PUSH', state: 'active' },
  { name: 'NBX_J06_OLYMPICS_RECAP', entry: 'list subscribe NBX_L19, filter NBX_SEG in C01,C02,C03', steps: 'push NBX_T_WC_PUSH, in-app NBX_T_APPOPEN_INAPP', state: 'active' },
];

const out = path.join(__dirname, '../../data/nbcu_demo/manifest.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ project: 19767, lists, fields, users, templates, blasts, journeys }, null, 2) + '\n');
console.log(`Wrote ${out}`);
```

Add to `package.json` `scripts`:

```json
"nbcu:manifest": "node scripts/nbcu-demo/build-manifest.js",
"nbcu:check": "node scripts/nbcu-demo/check-naming.js"
```

- [ ] **Step 4: Run generator, then the check**

Run: `npm run nbcu:manifest && npm run nbcu:check`
Expected: `OK: 25 names, 41 users`

- [ ] **Step 5: Negative check**

Run: `sed 's/"NBX_L12"/"nbx_L12"/' data/nbcu_demo/manifest.json > /tmp/bad.json && node scripts/nbcu-demo/check-naming.js /tmp/bad.json; echo exit=$?`
Expected: `bad name: nbx_L12` lines and `exit=1`.

- [ ] **Step 6: Commit**

```bash
git add scripts/nbcu-demo data/nbcu_demo/manifest.json package.json
git commit -m "Add NBCU demo seed manifest and naming check"
```

Note: `package.json` has unrelated uncommitted changes. Stage only the two new script lines (`git add -p package.json`).

---

### Task 2: Lists, fields, and users in Iterable

**Files:**
- Create: `data/nbcu_demo/ids.json`

**Interfaces:**
- Consumes: `manifest.json` `lists`, `users`.
- Produces: `ids.json` `{ "lists": { "NBX_L07": <id>, ... } }`.

- [ ] **Step 1: Check nothing NBX exists yet.** `user-iterable.get_lists`. Expected: no list name starts with `NBX_`. If any does, reuse its ID instead of creating a duplicate.
- [ ] **Step 2: Create the four lists.** `user-iterable.create_list` with `{ "name": "NBX_L07" }`, and the same for `NBX_L12`, `NBX_L19`, `NBX_L23`. Record each returned `listId` in `ids.json`.
- [ ] **Step 3: Write user fields.** `user-iterable.bulk_update_users` with every manifest user as `{ email, dataFields }`. For `rebecca@iterable.com`, send only the three `NBX_` fields (other fields on the profile stay as they are).
- [ ] **Step 4: Subscribe users.** For each list, `user-iterable.subscribe_to_list` with `{ listId, subscribers: [{ email }...] }` from the manifest's `users[].lists`.
- [ ] **Step 5: Verify.** `user-iterable.get_list_size` for each list. Expected: `NBX_L07` 11, `NBX_L12` 21, `NBX_L19` 12, `NBX_L23` 8. `user-iterable.get_user_by_email` for `rebecca@iterable.com` shows `NBX_SEG: "C07"`, `NBX_TIER: "A1"`, `NBX_REC_SLOT: "B7"`.
- [ ] **Step 6: Commit** `data/nbcu_demo/ids.json` with message `Record NBCU demo list IDs`.

---

### Task 3: Templates

**Interfaces:**
- Consumes: `manifest.json` `templates`.
- Produces: `ids.json` `templates: { "NBX_T_SNF_PUSH": <templateId>, ... }`.

- [ ] **Step 1: Push templates (6).** `user-iterable.upsert_push_template` with `{ clientTemplateId: <name>, name: <name>, messageTypeId: 105101, title, message }`. Don't pass `locale: "en"`: content saved only under `en` is skipped for `en-US` profiles (`pushSendSkip`, reason `LocaleMismatch`). Omitting `locale` saves both `en` and `en-US`. The same applies to the in-app and email templates.
- [ ] **Step 2: In-app template.** `user-iterable.upsert_inapp_template` with `{ clientTemplateId: "NBX_T_APPOPEN_INAPP", name: "NBX_T_APPOPEN_INAPP", messageTypeId: 125023, html: <simple centered card with title, message, and a "See the lineup" button linking to iterable://dismiss>, expirationDuration: "now+30d", inAppDisplaySettings: { "top": {"percentage": 0}, "bottom": {"percentage": 0}, "left": {"percentage": 0}, "right": {"percentage": 0} } }`.
- [ ] **Step 3: Email template.** Read one existing Marketing Message email template (`user-iterable.get_templates` with `templateType: "Base"`, `messageMedium: "Email"`, then `get_email_template`) and copy its `fromEmail` and `fromName`. Then `user-iterable.upsert_email_template` with `{ clientTemplateId: "NBX_T_CONTENT_EMAIL", name: "NBX_T_CONTENT_EMAIL", messageTypeId: 105099, subject: "Your fall premiere lineup", fromEmail, fromName, html: <simple single-column lineup email, no viewing data> }`.
- [ ] **Step 4: Look up IDs.** `user-iterable.get_template_by_client_id` for each name. Record the `templateId` values in `ids.json`.
- [ ] **Step 5: Verify.** `user-iterable.get_templates` filtered by name prefix shows 8 `NBX_T_` templates. Every name is uppercase.
- [ ] **Step 6: Commit** `ids.json` with message `Record NBCU demo template IDs`.

---

### Task 4: Push blasts (real sends)

**Interfaces:**
- Consumes: `ids.json` `lists.NBX_L07`, `templates`.
- Produces: `ids.json` `blasts: { "NBX_P_SNF_1207": <campaignId>, ... }`.

- [ ] **Step 1: Test push.** `user-iterable.send_push` to `rebecca@iterable.com` with the `NBX_T_SNF_PUSH` template ID. Ask Rebecca to confirm it arrived on her demo phone. **Stop if it didn't arrive.**
- [ ] **Step 2: Create blasts.** `user-iterable.create_blast_campaign` for each manifest blast: `{ name, templateId, listIds: [NBX_L07 id] }`.
- [ ] **Step 3: Send.** Today (Dec 7): `user-iterable.send_campaign` for `NBX_P_SNF_1207`, `NBX_P_VOICE_1207`, `NBX_P_SNL_1207`. Tomorrow (Dec 8): `NBX_P_WC_1208`. Rebecca taps SNF and SNL and ignores Voice and World Cup.
- [ ] **Step 4: Verify (after ~1 hour).** `user-iterable.get_campaign_metrics` for each campaign. Expected: 1 send each. Unique opens 1 for SNF and SNL, 0 for Voice and WC.
- [ ] **Step 5: Commit** `ids.json` with message `Record NBCU demo blast campaign IDs`.

---

### Task 5: Journeys J01–J06

**Interfaces:**
- Consumes: `manifest.json` `journeys`, template and list names.
- Produces: `ids.json` `journeys: { "NBX_J01_SNF_KICKOFF": <journeyId>, ... }`.

- [ ] **Step 1: Create drafts.** One `nova_agent` call per journey on the `Iterable Production` MCP, timezone America/Los_Angeles:
  `Create a journey draft named "<name>". Entry: <entry>. Steps: <steps>. Use only the NBX_ templates and lists named here. Don't publish.`
  When Nova returns "Proceed? (yes/no)", show Rebecca the message and send her answer on the same `threadId`.
- [ ] **Step 2: Verify each draft.** `view_journey_canvas` for each journey ID. Confirm the entry, filter or split, and steps match the manifest. Fix any mismatch with a follow-up `nova_agent` edit on the same thread.
- [ ] **Step 3: Rebecca publishes in the UI** (about 5 min): publish all six, then turn off J03 and J04. Lists are already populated (Task 2), and list-subscribe triggers only fire on new subscriptions, so publishing doesn't send to seed users.
- [ ] **Step 4: Verify the audit answers.** Read-only `nova_agent`:
  - "Which journeys use list NBX_L12? Flag any that are inactive." Expected: J01 (active), J03 (inactive).
  - "Which active journeys reference the user field NBX_SEG? Summarize each." Expected: J02, J06.
  - "Where is list NBX_L23 used?" Expected: nowhere.
  If an answer is wrong, fix the journey (not the expected answer) and rerun.
- [ ] **Step 5: Commit** `ids.json` with message `Record NBCU demo journey IDs`.

---

### Task 6: Run-of-show doc and dry run

**Files:**
- Create: `docs/nbcu_mcp_v2_demo.md`

- [ ] **Step 1: Write the doc** in the style of `docs/treatmap_demo_prompt.md`:
  - **Setup:** Cursor, this repo, the `Iterable Production` MCP (project 19767) connected, a fresh agent chat.
  - **Segment 1 prompts (8 min):**
    1. "Summarize push performance for NBX_P_ campaigns sent in the last 7 days, Pacific time, and chart unique open rate by campaign. Read-only."
    2. "Which journeys use list NBX_L12? Flag any that are inactive. Read-only."
    3. "Audit active journeys that reference NBX_SEG and summarize what each does. Read-only."
    Each prompt has its expected answer and a one-line talk track (zero viewership exposure, their coded naming, the WHOOP "find all journeys with this attribute" reaction).
  - **Segment 2 (12 min):** the one-prompt build from the spec. Read out Nova's "Proceed?" as the human-in-control moment. Show the canvas. Then preview and proof `NBX_T_CONTENT_EMAIL` to `rebecca@iterable.com`, framed as "what's coming for content". Say plainly that push preview isn't at GA.
  - **Guardrail lines to say out loud:** no viewing data enters Iterable; codes, not titles; a human publishes.
  - **Reset:** delete the `NBX_J07_FALL_PREMIERE_LAUNCH` draft so the build can be rerun. After the demo, archive `NBX_P_*` campaigns, and turn off and archive J01–J06 if Rebecca wants a clean project.
- [ ] **Step 2: Dry run in Cursor.** Run every prompt in a fresh chat. Record the actual answers. Confirm the journey canvas renders inline. If it doesn't, write the fallback (agent describes the flow, open the journey in Iterable) into the doc.
- [ ] **Step 3: Delete the dry-run J07 draft** (with Rebecca's confirmation via Nova).
- [ ] **Step 4: Commit**

```bash
git add docs/nbcu_mcp_v2_demo.md
git commit -m "Add NBCU MCP v2 demo run-of-show"
```
