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
