import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { deals } from '../app/data.js';

const domains = new Map([
  ['Amazon', 'www.amazon.com'],
  ['Walmart', 'www.walmart.com'],
  ['Best Buy', 'www.bestbuy.com'],
  ['Target', 'www.target.com'],
  ['Google Store', 'store.google.com'],
]);
const directPaths = new Map([
  ['Amazon', /\/dp\/[A-Z0-9]{10}(?:[/?#]|$)/],
  ['Walmart', /\/ip\/(?:[^/?#]+\/)?\d+(?:[?#]|$)/],
  ['Best Buy', /\/site\/(?:[^/?#]+\/)?\d+\.p(?:[?#]|$)|\/product\/[^?#]+\/[A-Z0-9]+(?:[?#]|$)/],
  ['Target', /\/p\/[^?#]+/],
]);
const required = ['id', 'title', 'store', 'category', 'price', 'was', 'url', 'checked', 'source', 'signal', 'signalNote'];
const ids = new Set();
const pairs = new Set();
const literalSource = await readFile(new URL('../app/data.js', import.meta.url), 'utf8');
let direct = 0;
const stores = new Map();
const categories = new Map();

for (const deal of deals) {
  for (const field of required) assert.ok(deal[field] !== undefined && deal[field] !== '', `${deal.id}: missing ${field}`);
  assert.ok(!ids.has(deal.id), `duplicate id: ${deal.id}`);
  ids.add(deal.id);
  const pair = `${deal.title}\0${deal.store}`;
  assert.ok(!pairs.has(pair), `duplicate title/store: ${deal.title} at ${deal.store}`);
  pairs.add(pair);
  assert.equal(deal.discount, Math.round((1 - deal.price / deal.was) * 100), `${deal.id}: discount mismatch`);
  assert.ok(['new-low', 'strong', 'routine'].includes(deal.signal), `${deal.id}: invalid signal`);
  assert.match(deal.checked, /^2026-11-28T.*Z$/);
  assert.ok(Number.isFinite(Date.parse(deal.checked)), `${deal.id}: invalid timestamp`);
  assert.equal(new Date(deal.checked).toISOString().replace('.000Z', 'Z'), deal.checked, `${deal.id}: timestamp is not canonical UTC`);

  assert.equal(typeof deal.url, 'string', `${deal.id}: URL must be a string literal`);
  assert.match(deal.url, /^https:\/\/[^/]+\/[^"\\]*$/);
  assert.ok(literalSource.includes(JSON.stringify(deal.url)), `${deal.id}: URL is not written as a source literal`);
  const url = new URL(deal.url);
  assert.equal(url.protocol, 'https:');
  assert.equal(url.hostname, domains.get(deal.store), `${deal.id}: URL/store mismatch`);

  if (directPaths.get(deal.store)?.test(url.pathname)) direct += 1;
  stores.set(deal.store, (stores.get(deal.store) ?? 0) + 1);
  categories.set(deal.category, (categories.get(deal.category) ?? 0) + 1);
}

console.log(`Validated ${deals.length} deals; ${direct} direct product links, ${deals.length - direct} search links.`);
console.log(`By store: ${[...stores].map(([name, count]) => `${name} ${count}`).join(', ')}`);
console.log(`By category: ${[...categories].map(([name, count]) => `${name} ${count}`).join(', ')}`);
