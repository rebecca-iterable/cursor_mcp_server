#!/usr/bin/env node
/**
 * Generates an ILLUSTRATIVE Nextdoor-scale dataset for the Treat Map MCP demo.
 * Numbers are synthetic, shaped to resemble journey-linked campaign metrics.
 *
 * Usage: node scripts/generate-treatmap-sample.js [2025|2026]   (default 2025)
 *
 * Output:
 *   metrics/treatmap_sample/treatmap_<year>_sample_journey_metrics.csv
 *   metrics/treatmap_sample/treatmap_<year>_sample_summary.json
 */

const fs = require('fs');
const path = require('path');

const YEAR = process.argv[2] || '2025';
if (!['2025', '2026'].includes(YEAR)) throw new Error('Year must be 2025 or 2026');

let seed = YEAR === '2026' ? 20261031 : 20251031;
function rand() {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
}
function jitter(value, pct = 0.08) {
  return value * (1 + (rand() * 2 - 1) * pct);
}

const CONFIG_2025 = {
  journey: { id: 3100417, name: 'Treat Map 2025 - Neighborhood Treat Map' },
  nodes: [
  { campaignId: 18800101, name: 'TM25 - Business: Add Your Business', audience: 'business', node: 'B1 Invite', sendDate: '2025-10-14', daysBefore: 17, openRate: 0.31, ctr: 0.062, conv: 'treatMapPinAdded', convRate: 0.21, unsubRate: 0.0021 },
  { campaignId: 18800102, name: 'TM25 - Business: Reminder (no pin yet)', audience: 'business', node: 'B2 Reminder', sendDate: '2025-10-21', daysBefore: 10, openRate: 0.27, ctr: 0.048, conv: 'treatMapPinAdded', convRate: 0.18, unsubRate: 0.0024 },
  { campaignId: 18800103, name: 'TM25 - Business: Boost Your Pin (Quick Create Ad)', audience: 'business', node: 'B3 Boost Upsell', sendDate: '2025-10-24', daysBefore: 7, openRate: 0.29, ctr: 0.041, conv: 'quickCreateAdPurchased', convRate: 0.065, unsubRate: 0.0018 },
  { campaignId: 18800201, name: 'TM25 - Neighbor: Add Your House', audience: 'neighbor', node: 'N1 Add House', sendDate: '2025-10-17', daysBefore: 14, openRate: 0.24, ctr: 0.038, conv: 'treatMapPinAdded', convRate: 0.12, unsubRate: 0.0016 },
  { campaignId: 18800202, name: 'TM25 - Neighbor: Map Is Live', audience: 'neighbor', node: 'N2 Map Live', sendDate: '2025-10-25', daysBefore: 6, openRate: 0.33, ctr: 0.071, conv: 'treatMapViewed', convRate: 0.62, unsubRate: 0.0012 },
  { campaignId: 18800203, name: 'TM25 - Neighbor: Halloween Night Reminder', audience: 'neighbor', node: 'N3 Night-Of', sendDate: '2025-10-31', daysBefore: 0, openRate: 0.36, ctr: 0.052, conv: 'treatMapViewed', convRate: 0.55, unsubRate: 0.0034 },
  ],
  countryMult: {},
  inAppShare: { business: 0.44, neighbor: 0.61 },
  audienceSize: { business: 2_400_000, neighbor: 41_000_000 },
};

// Mirrors the live [DEMO] TM26 journey (1095683) and its campaign IDs, at Nextdoor scale.
const CONFIG_2026 = {
  journey: { id: 1095683, name: '[DEMO] TM26 - Neighborhood Treat Map' },
  nodes: [
    { campaignId: 20738922, name: 'adding business', audience: 'business', node: 'B1 Add Your Business', sendDate: '2026-10-29', daysBefore: 2, openRate: 0.33, ctr: 0.068, conv: 'treatMapPinAdded', convRate: 0.23, unsubRate: 0.0019 },
    { campaignId: 20738927, name: 'adding home', audience: 'neighbor', node: 'N1 Add Your Home', sendDate: '2026-10-29', daysBefore: 2, openRate: 0.27, ctr: 0.046, conv: 'treatMapPinAdded', convRate: 0.15, unsubRate: 0.0015 },
    { campaignId: 20738928, name: 'treatmap live', audience: 'neighbor', node: 'N2 Map Is Live', sendDate: '2026-10-30', daysBefore: 1, openRate: 0.35, ctr: 0.075, conv: 'treatMapViewed', convRate: 0.64, unsubRate: 0.0013 },
  ],
  countryMult: { GB: 0.70, AU: 0.48 },
  inAppShare: { business: 0.51, neighbor: 0.67 },
  audienceSize: { business: 2_650_000, neighbor: 43_500_000 },
};

const CONFIG = YEAR === '2026' ? CONFIG_2026 : CONFIG_2025;
const JOURNEY = CONFIG.journey;
const NODES = CONFIG.nodes;

const COUNTRIES = [
  { code: 'US', share: 0.78, mult: 1.0 },
  { code: 'CA', share: 0.07, mult: 0.92 },
  { code: 'GB', share: 0.08, mult: 0.58 },
  { code: 'AU', share: 0.04, mult: 0.41 },
  { code: 'NL', share: 0.03, mult: 0.37 },
].map(c => ({ ...c, mult: CONFIG.countryMult[c.code] ?? c.mult }));

const BUSINESS_SEGMENTS = [
  { segment: 'Food & Bakery', share: 0.22, mult: 1.55 },
  { segment: 'Retail', share: 0.18, mult: 1.30 },
  { segment: 'Pet Services', share: 0.10, mult: 1.05 },
  { segment: 'Health & Fitness', share: 0.15, mult: 0.80 },
  { segment: 'Home Services', share: 0.35, mult: 0.55 },
];
const BUSINESS_ADVERTISER = [
  { status: 'active', share: 0.25, mult: 1.25 },
  { status: 'lapsed', share: 0.30, mult: 1.10 },
  { status: 'never', share: 0.45, mult: 0.85 },
];

const NEIGHBOR_SEGMENTS = [
  { segment: 'Household with kids', share: 0.34, mult: 1.65 },
  { segment: 'Household no kids', share: 0.46, mult: 0.80 },
  { segment: 'Dormant (90d+ inactive)', share: 0.20, mult: 0.45 },
];

const AUDIENCE_SIZE = CONFIG.audienceSize;

const rows = [];

for (const node of NODES) {
  const segs = node.audience === 'business' ? BUSINESS_SEGMENTS : NEIGHBOR_SEGMENTS;
  const subs = node.audience === 'business' ? BUSINESS_ADVERTISER : [{ status: 'n/a', share: 1, mult: 1 }];
  const reach = node.node === 'B2 Reminder' ? 0.72 : node.node === 'B3 Boost Upsell' ? 0.28 : 1;

  for (const c of COUNTRIES) {
    for (const s of segs) {
      for (const a of subs) {
        const sends = Math.round(jitter(AUDIENCE_SIZE[node.audience] * reach * c.share * s.share * a.share, 0.04));
        if (sends < 500) continue;

        const engagementMult = c.mult * s.mult * a.mult;
        const delivered = Math.round(sends * jitter(0.985, 0.005));
        const uniqueOpens = Math.round(delivered * Math.min(0.75, jitter(node.openRate * Math.sqrt(engagementMult), 0.06)));
        const uniqueClicks = Math.round(delivered * Math.min(0.3, jitter(node.ctr * engagementMult, 0.07)));

        let convMult = 1;
        if (node.conv === 'quickCreateAdPurchased' && a.status === 'lapsed') convMult = 1.9;
        if (node.conv === 'quickCreateAdPurchased' && a.status === 'never') convMult = 0.6;
        const conversions = Math.round(uniqueClicks * Math.min(0.95, jitter(node.convRate * convMult, 0.08)));

        let unsubMult = 1;
        if (s.segment.startsWith('Dormant')) unsubMult = node.node === 'N3 Night-Of' ? 4.2 : 2.1;
        if (c.code !== 'US' && c.code !== 'CA') unsubMult *= 1.6;
        const unsubscribes = Math.round(delivered * jitter(node.unsubRate * unsubMult, 0.1));
        const complaints = Math.round(unsubscribes * jitter(0.06, 0.2));

        const appClicks = Math.round(uniqueClicks * jitter(CONFIG.inAppShare[node.audience], 0.05));

        rows.push({
          journeyId: JOURNEY.id,
          journeyName: JOURNEY.name,
          campaignId: node.campaignId,
          campaignName: node.name,
          journeyNode: node.node,
          audience: node.audience,
          sendDate: node.sendDate,
          daysBeforeHalloween: node.daysBefore,
          country: c.code,
          segment: s.segment,
          advertiserStatus: a.status,
          sends,
          delivered,
          uniqueOpens,
          uniqueClicks,
          clicksOpenedInApp: appClicks,
          clicksOpenedInMobileWeb: uniqueClicks - appClicks,
          conversionEvent: node.conv,
          conversions,
          unsubscribes,
          complaints,
        });
      }
    }
  }
}

const outDir = path.join(__dirname, '..', 'metrics', 'treatmap_sample');
fs.mkdirSync(outDir, { recursive: true });

const headers = Object.keys(rows[0]);
const csv = [headers.join(',')]
  .concat(rows.map(r => headers.map(h => (String(r[h]).includes(',') ? `"${r[h]}"` : r[h])).join(',')))
  .join('\n');
fs.writeFileSync(path.join(outDir, `treatmap_${YEAR}_sample_journey_metrics.csv`), csv + '\n');

function rollup(keyFn) {
  const out = {};
  for (const r of rows) {
    const k = keyFn(r);
    if (k === null) continue;
    const t = (out[k] ||= { sends: 0, delivered: 0, uniqueOpens: 0, uniqueClicks: 0, conversions: 0, unsubscribes: 0, complaints: 0, clicksOpenedInApp: 0 });
    for (const f of Object.keys(t)) t[f] += r[f];
  }
  for (const t of Object.values(out)) {
    t.openRate = +(t.uniqueOpens / t.delivered * 100).toFixed(1);
    t.clickRate = +(t.uniqueClicks / t.delivered * 100).toFixed(2);
    t.clickToOpen = +(t.uniqueClicks / t.uniqueOpens * 100).toFixed(1);
    t.convPerClick = +(t.conversions / t.uniqueClicks * 100).toFixed(1);
    t.convPer1kDelivered = +(t.conversions / t.delivered * 1000).toFixed(2);
    t.unsubRate = +(t.unsubscribes / t.delivered * 100).toFixed(3);
    t.inAppClickShare = +(t.clicksOpenedInApp / t.uniqueClicks * 100).toFixed(1);
  }
  return out;
}

const summary = {
  note: 'ILLUSTRATIVE SAMPLE DATA - synthetic, not Nextdoor production metrics',
  rowCount: rows.length,
  byAudience: rollup(r => r.audience),
  byNode: rollup(r => `${r.journeyNode} | ${r.campaignName}`),
  byCountry: rollup(r => r.country),
  byBusinessCategory: rollup(r => (r.audience === 'business' && r.conversionEvent === 'treatMapPinAdded' ? r.segment : null)),
  byAdvertiserStatus: rollup(r => (r.audience === 'business' ? `${r.journeyNode} | ${r.advertiserStatus}` : null)),
  byNeighborSegment: rollup(r => (r.audience === 'neighbor' ? r.segment : null)),
  byNeighborSegmentByNode: rollup(r => (r.audience === 'neighbor' ? `${r.journeyNode} | ${r.segment}` : null)),
};
fs.writeFileSync(path.join(outDir, `treatmap_${YEAR}_sample_summary.json`), JSON.stringify(summary, null, 2) + '\n');

console.log(`Wrote ${rows.length} rows to ${outDir}`);
