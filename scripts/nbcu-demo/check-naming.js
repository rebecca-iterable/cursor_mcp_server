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
