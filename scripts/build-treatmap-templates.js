#!/usr/bin/env node
/**
 * Builds the three [DEMO] Treat Map journey emails from the components of
 * Nextdoor's "Add your home" Treat Map email (template 26816901).
 *
 * Output: templates/template_treatmap_demo_{business,add_home,map_live}.html
 */

const fs = require('fs');
const path = require('path');

const ASSET = 'https://library.iterable.com/2511/15850';
const IMG = {
  wordmark: `${ASSET}/c7c0318db9ea4a5d9b320acc948f2293-logo-nextdoor-wordmark-0513-1.png`,
  mapHero: `${ASSET}/fcc8d0504fb64ed0b073495de85f5e82-treatmap-view2-1-1.png`,
  iconDark: `${ASSET}/ee39ab3109f54b608cb041205750b3ed-leading-icon.png`,
  iconLight: `${ASSET}/0efd8f99aef7414195c05f6fc7e82474-leading-icon-1.png`,
  hauntedHouse: `${ASSET}/8d482413b522418e8ef240276b38e9a9-haunted-house-fill.png`,
  pumpkin: `${ASSET}/a98e457f7b494340bcf2a906ef88c025-pumpkin-fill.png`,
  ghost: `${ASSET}/ad470d5501d940c9828923f08b99ea01-ghost-fill.png`,
};

const MAP_URL = 'https://nextdoor.com/treat_map';
const link = (params) => `${MAP_URL}?${params}&init_source=email`;

const head = (title) => `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en" xml:lang="en">
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8">
<meta name="viewport" content="width=device-width">
<title>${title}</title>
<style>
@media only screen and (max-width:600px) {
  .body, .container { width:100% !important; }
  .container { min-width:100% !important; }
  .mobile-padding { padding-left:18px !important; padding-right:18px !important; }
  .mobile-font-18 { font-size:18px !important; line-height:22px !important; }
  .mobile-font-32 { font-size:32px !important; line-height:36px !important; }
  .cta-height { padding-top:16px !important; padding-bottom:16px !important; }
}
</style>
</head>
<body style="margin:0;padding:0;width:100% !important;min-width:100%;background-color:#f0f2f5;color:#414142;font-family:Arial,sans-serif;font-size:16px;line-height:1.3;">
<table role="presentation" class="body" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;margin:0;padding:0;background-color:#f0f2f5;border-collapse:collapse;border-spacing:0;">
<tr><td align="center" valign="top">
<table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;margin:0 auto;background-color:#ffffff;border-collapse:collapse;border-spacing:0;">
<tr><td valign="top">`;

const hero = ({ headline, body, cta }) => `
<!-- Orange Wrapper -->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FF5200" style="width:100%;border-collapse:collapse;background-color:#FF5200;">
<tr><td align="center" bgcolor="#FF5200" style="background-color:#FF5200;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;border-collapse:collapse;">
  <tr><td>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">
    <tr><td align="center" style="padding:32px 24px 8px 24px;">
      <a href="${MAP_URL}/?init_source=email" style="text-decoration:none;"><img src="${IMG.wordmark}" alt="Nextdoor" width="150" style="display:block;width:150px;max-width:150px;height:auto;margin:0 auto;border:0;" /></a>
    </td></tr>
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">
    <tr><td class="mobile-padding" style="padding:16px 24px 0 24px;">
      <p class="mobile-font-32" style="margin:0;padding:0;color:#fff;font-family:Arial,sans-serif;font-size:32px;font-weight:600;line-height:36px;text-align:center;">${headline}</p>
      <div style="height:24px;line-height:24px;font-size:24px;">&nbsp;</div>
      <p class="mobile-font-18" style="margin:0;padding:0 24px;color:#fff;font-family:Arial,sans-serif;font-size:16px;font-weight:400;line-height:20px;text-align:center;">${body}</p>
      <div style="height:24px;line-height:24px;font-size:24px;">&nbsp;</div>
    </td></tr>
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">
    <tr><td align="center" style="padding:0 24px 32px 24px;">
      <a href="${cta.href}" class="mobile-font-18 cta-height" style="display:inline-block;padding:8px 20px;background-color:#ffffff;border-radius:999px;color:#232F46;font-family:Arial,sans-serif;font-size:18px;font-weight:600;line-height:36px;text-align:center;text-decoration:none;white-space:nowrap;">
        <img src="${IMG.iconDark}" width="26" alt="" style="display:inline-block;width:26px;margin:0 2px 0 0;border:0;vertical-align:middle;" />
        <span class="mobile-font-18" style="vertical-align:middle;font-size:16px;font-family:Arial,sans-serif;font-weight:600;">${cta.label}</span>
      </a>
    </td></tr>
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">
    <tr><td align="center" style="padding:0 24px;">
      <a href="${cta.href}" style="text-decoration:none;"><img src="${IMG.mapHero}" alt="Nextdoor Treat Map" width="300" style="display:block;width:300px;max-width:300px;height:auto;margin:0 auto;border:0;" /></a>
    </td></tr>
    </table>
  </td></tr>
  </table>
</td></tr>
</table>
<!-- END Orange Wrapper -->`;

const cardRow = (icon, text) => `
      <div style="height:8px;line-height:8px;font-size:8px;">&nbsp;</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">
      <tr>
        <td width="40" valign="top" style="width:40px;padding:0;"><img src="${icon}" width="28" height="28" alt="" style="display:block;border:0;outline:none;width:28px;height:28px;"></td>
        <td valign="middle"><p class="mobile-font-18" style="margin:0;padding:0;color:#fff;font-family:Arial,sans-serif;font-size:16px;font-weight:400;line-height:20px;">${text}</p></td>
      </tr>
      </table>`;

const card = ({ title, body, rows }) => `
<!-- Card -->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">
<tr><td class="mobile-padding" style="padding:24px 24px 0 24px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background-color:#000;border:1px solid #000;border-radius:12px;border-collapse:separate;">
  <tr><td style="padding:16px;">
      <p class="mobile-font-18" style="margin:0;padding:0 0 8px 0;color:#fff;font-family:Arial,sans-serif;font-size:16px;font-weight:600;line-height:20px;">${title}</p>
      <p class="mobile-font-18" style="margin:0;padding:0 0 8px 0;color:#fff;font-family:Arial,sans-serif;font-size:16px;font-weight:400;line-height:20px;">${body}</p>${rows.map(([icon, text]) => cardRow(icon, text)).join('')}
  </td></tr>
  </table>
</td></tr>
</table>
<!-- END Card -->`;

const secondaryButton = ({ href, label }) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">
<tr><td align="center" style="padding:24px 24px 0 24px;">
  <a href="${href}" class="mobile-font-18 cta-height" style="display:block;padding:8px 20px;background-color:#FF5200;border-radius:999px;color:#fff;font-family:Arial,sans-serif;font-size:18px;font-weight:600;line-height:36px;text-align:center;text-decoration:none;white-space:nowrap;">
    <img src="${IMG.iconLight}" width="26" alt="" style="display:inline-block;width:26px;margin:0 2px 0 0;border:0;vertical-align:middle;" />
    <span class="mobile-font-18" style="vertical-align:middle;font-size:16px;font-family:Arial,sans-serif;font-weight:600;">${label}</span>
  </a>
</td></tr>
</table>`;

const footer = (audienceLine) => `
<table role="presentation" style="border-collapse:collapse;border-spacing:0;width:100%;"><tr><td height="24" style="font-size:24px;line-height:24px;padding:0;background-color:#fff;">&nbsp;</td></tr></table>
<hr>
<table role="presentation" width="100%" style="border-collapse:collapse;border-spacing:0;width:100%;">
<tr><td style="padding:24px;font-family:Arial,sans-serif;">
  <p style="margin:0;padding:0;color:#576580;font-size:13px;line-height:16px;">${audienceLine}</p>
  <div style="height:16px;line-height:16px;font-size:16px;">&nbsp;</div>
  <p style="margin:0;padding:0;color:#576580;font-size:13px;line-height:16px;">Internal Iterable demo email based on Nextdoor's Treat Map design. Not sent by Nextdoor.</p>
  <div style="height:16px;line-height:16px;font-size:16px;">&nbsp;</div>
  <p style="margin:0;padding:0;color:#576580;font-size:13px;line-height:16px;">
    <a href="{{unsubscribeMessageTypeUrl}}" style="color:#576580;font-size:13px;">Unsubscribe</a> or
    <a href="{{hostedUnsubscribeUrl}}" style="color:#576580;font-size:13px;">adjust your email settings</a>
  </p>
</td></tr>
</table>`;

const tail = `
</td></tr>
</table>
</td></tr>
</table>
<div style="display:none;white-space:nowrap;font:16px courier;line-height:0;">&nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp;</div>
</body>
</html>
`;

const cityNeighbors = '{{#if city}}{{city}} {{else}}{{/if}}neighbors';

const TEMPLATES = {
  business: head('Nextdoor for Business') +
    hero({
      headline: 'Put {{#if businessName}}{{businessName}}{{else}}your business{{/if}} on the Treat Map',
      body: `Halloween is the biggest foot-traffic night of the fall. Add your business so ${cityNeighbors} planning their routes can find your treats, deals, and events.`,
      cta: { label: 'Add your business', href: link('open_composer=true&subflow=treat&treatMapLocationType=SPOT') },
    }) +
    card({
      title: 'Ways to join in',
      body: 'Businesses on the map show up right next to the homes neighbors are already visiting.',
      rows: [
        [IMG.pumpkin, 'Hand out treats at your door'],
        [IMG.ghost, 'Host a costume contest or kids event'],
        [IMG.hauntedHouse, 'Share a Halloween-only deal'],
      ],
    }) +
    secondaryButton({ label: 'Boost your pin with an ad', href: 'https://business.nextdoor.com/?init_source=email' }) +
    footer('You received this email as a business owner on Nextdoor.com') +
    tail,

  addHome: head('Nextdoor') +
    hero({
      headline: 'Show off your Halloween spirit',
      body: `Add your home to the Treat Map so verified ${cityNeighbors} can find your spooky decorations and tasty treats.`,
      cta: { label: 'Add your home', href: link('open_composer=true&subflow=treat&treatMapLocationType=HOME') },
    }) +
    card({
      title: 'No treats? No problem',
      body: 'Help your neighbors celebrate spooky season by adding local Halloween spots and wicked events to the Treat Map.',
      rows: [
        [IMG.hauntedHouse, 'Haunted houses'],
        [IMG.pumpkin, 'Pumpkin patches'],
        [IMG.ghost, 'Costume contests'],
      ],
    }) +
    secondaryButton({ label: 'Add a local spot', href: link('open_composer=true&subflow=treat&treatMapLocationType=SPOT') }) +
    footer('You received this email as a registered user of Nextdoor.com') +
    tail,

  mapLive: head('Nextdoor') +
    hero({
      headline: 'The Treat Map is live{{#if city}} in {{city}}{{/if}}',
      body: 'See which homes are handing out treats, find haunted houses and pumpkin patches nearby, and plan the perfect route.',
      cta: { label: 'Explore the Treat Map', href: link('view=map') },
    }) +
    card({
      title: 'What neighbors are adding',
      body: `Here's what's already on the map near you.`,
      rows: [
        [IMG.hauntedHouse, 'Haunted houses and spooky decorations'],
        [IMG.pumpkin, 'Full-size candy bar stops'],
        [IMG.ghost, 'Local businesses handing out treats'],
      ],
    }) +
    secondaryButton({ label: 'Add your home', href: link('open_composer=true&subflow=treat&treatMapLocationType=HOME') }) +
    footer('You received this email as a registered user of Nextdoor.com') +
    tail,
};

const outDir = path.join(__dirname, '..', 'templates');
const files = {
  business: 'template_treatmap_demo_business.html',
  addHome: 'template_treatmap_demo_add_home.html',
  mapLive: 'template_treatmap_demo_map_live.html',
};
for (const [key, file] of Object.entries(files)) {
  fs.writeFileSync(path.join(outDir, file), TEMPLATES[key]);
  console.log(`${file}: ${TEMPLATES[key].length} chars`);
}
