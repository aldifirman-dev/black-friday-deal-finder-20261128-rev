import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deals } from '../app/data.js';

const expectedStores = { Amazon: 39, Walmart: 9, 'Best Buy': 9, Target: 19 };
const expectedCategories = {
  Audio: 14, TVs: 11, Computing: 9, Gaming: 7, Home: 10,
  Kitchen: 6, Beauty: 3, Toys: 8, 'Smart home': 8,
};
const required = [
  'id', 'title', 'store', 'category', 'price', 'was', 'url',
  'checked', 'source', 'signal', 'signalNote',
];
const domains = {
  Amazon: 'amazon.com',
  Walmart: 'walmart.com',
  'Best Buy': 'bestbuy.com',
  Target: 'target.com',
};
const byStore = {};
const byCategory = {};
const bySignal = {};
const ids = new Set();
const titlesAtStores = new Set();
let direct = 0;
let searches = 0;

const dataSource = readFileSync(new URL('../app/data.js', import.meta.url), 'utf8');
const literalLinks = [...dataSource.matchAll(/url:\s*'(https:\/\/[^']+)'/g)];
assert.equal(literalLinks.length, deals.length, 'each deal URL must be a plain https string literal');

for (const deal of deals) {
  for (const field of required) assert.ok(field in deal, `${deal.id} is missing ${field}`);
  assert.ok(!ids.has(deal.id), `duplicate id: ${deal.id}`);
  ids.add(deal.id);
  const pair = `${deal.title}\u0000${deal.store}`;
  assert.ok(!titlesAtStores.has(pair), `duplicate product/store: ${deal.title} at ${deal.store}`);
  titlesAtStores.add(pair);
  assert.equal(deal.discount, Math.round((1 - deal.price / deal.was) * 100), `${deal.id} discount`);
  assert.match(deal.url, /^https:\/\/[a-z0-9.-]+(?:\/|$)/, `${deal.id} link must use https`);
  assert.ok(new URL(deal.url).hostname.endsWith(domains[deal.store]), `${deal.id} URL does not match ${deal.store}`);
  assert.match(deal.checked, /^2026-11-28T\d{2}:\d{2}:\d{2}Z$/, `${deal.id} checked time`);
  assert.ok(['new-low', 'strong', 'routine'].includes(deal.signal), `${deal.id} signal`);
  byStore[deal.store] = (byStore[deal.store] || 0) + 1;
  byCategory[deal.category] = (byCategory[deal.category] || 0) + 1;
  bySignal[deal.signal] = (bySignal[deal.signal] || 0) + 1;
  if (/\/(?:s|search)\?|searchpage\.jsp\?/.test(new URL(deal.url).pathname + new URL(deal.url).search)) searches += 1;
  else direct += 1;
}

assert.equal(deals.length, 76);
assert.deepEqual(byStore, expectedStores);
assert.deepEqual(byCategory, expectedCategories);
assert.equal(bySignal['new-low'], 2);
assert.ok(bySignal.strong >= 26, `expected at least 26 strong deals, got ${bySignal.strong}`);
assert.equal(bySignal.routine + bySignal.strong + bySignal['new-low'], deals.length);

console.log(`Deals: ${deals.length}`);
console.log(`Stores: ${Object.entries(byStore).map(([name, count]) => `${name} ${count}`).join(', ')}`);
console.log(`Categories: ${Object.entries(byCategory).map(([name, count]) => `${name} ${count}`).join(', ')}`);
console.log(`Signals: strong ${bySignal.strong}, routine ${bySignal.routine}, new-low ${bySignal['new-low']}`);
console.log(`Links: ${direct} direct product pages, ${searches} store search pages`);
