import { categories } from './filters.js';
import { money, saved, shortDate } from './format.js';

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => (
  `&#${char.charCodeAt(0)};`
));
const signalNames = {
  'new-low': 'New low',
  strong: 'Strong deal',
  routine: 'Routine sale',
};

function otherStores(deal, deals) {
  return deals.filter((item) => item.title === deal.title && item.store !== deal.store);
}

function comparisonLine(deal, deals, detailed = false) {
  const peers = otherStores(deal, deals);
  if (!peers.length) return '';
  const all = [deal, ...peers].sort((a, b) => a.store.localeCompare(b.store));
  const entries = all.map((item) => (
    `<span>${escapeHTML(item.store)} <b>${money(item.price)}</b></span>`
  )).join('<i aria-hidden="true">/</i>');
  const note = deal.title === 'Beats Solo 4 headphones'
    ? ' · Target listing is Warm White; Amazon is Cloud Pink'
    : '';
  return `<div class="${detailed ? 'also-at' : 'compare'}"><span class="compare-label">${detailed ? 'Also at' : 'Compare across stores'}</span><div class="compare-prices">${entries}</div>${note ? `<small>${note.slice(3)}</small>` : ''}</div>`;
}

function dealCard(deal, deals) {
  const title = escapeHTML(deal.title);
  const signalClass = deal.signal === 'new-low' ? 'new-low' : deal.signal;
  return `<article class="deal-card">
    <div class="card-topline"><span class="category-tag">${escapeHTML(deal.category)}</span><span class="signal ${signalClass}">${signalNames[deal.signal]}</span></div>
    <a class="deal-title" href="#/deal/${encodeURIComponent(deal.id)}">${title}</a>
    <div class="store-name">${escapeHTML(deal.store)}</div>
    <div class="price-line"><strong>${money(deal.price)}</strong><s>${money(deal.was)}</s><b class="discount">${deal.discount}% off</b></div>
    <div class="saving-line">Save ${money(saved(deal))}</div>
    <p class="signal-note">${escapeHTML(deal.signalNote)}</p>
    ${comparisonLine(deal, deals)}
    <div class="card-bottom"><a class="store-button" href="${escapeHTML(deal.url)}" target="_blank" rel="noopener noreferrer">View at ${escapeHTML(deal.store)} <span aria-hidden="true">↗</span></a><span class="checked">Checked ${shortDate(deal.checked)}<br>· ${escapeHTML(deal.source)}</span></div>
  </article>`;
}

function controls(state, stores) {
  const categoryButtons = ['All', ...categories].map((category) => {
    const value = category === 'All' ? '' : category;
    const selected = state.category === value;
    return `<button class="chip${selected ? ' active' : ''}" type="button" data-category="${escapeHTML(value)}" aria-pressed="${selected}">${escapeHTML(category)}</button>`;
  }).join('');
  const storeOptions = ['All stores', ...stores].map((store) => {
    const value = store === 'All stores' ? '' : store;
    return `<option value="${escapeHTML(value)}"${state.store === value ? ' selected' : ''}>${escapeHTML(store)}</option>`;
  }).join('');
  const signals = [
    ['all', 'All signals'], ['new-low', 'New lows'], ['strong', 'Strong deals'], ['routine', 'Routine sales'],
  ].map(([value, label]) => `<option value="${value}"${state.signal === value ? ' selected' : ''}>${label}</option>`).join('');
  return `<section class="finder" aria-label="Find a deal">
    <label class="search-wrap"><span aria-hidden="true">⌕</span><input id="search" type="search" placeholder="Search products, stores, categories" value="${escapeHTML(state.q)}" autocomplete="off"></label>
    <div class="category-chips" aria-label="Categories">${categoryButtons}</div>
    <div class="filter-row">
      <label>Store<select id="store-filter">${storeOptions}</select></label>
      <label>Discount<select id="min-filter"><option value="0"${state.min === '0' ? ' selected' : ''}>Any</option><option value="30"${state.min === '30' ? ' selected' : ''}>30%+</option><option value="50"${state.min === '50' ? ' selected' : ''}>50%+</option><option value="60"${state.min === '60' ? ' selected' : ''}>60%+</option></select></label>
      <label>Signal<select id="signal-filter">${signals}</select></label>
      <label class="sort-label">Sort<select id="sort-filter"><option value="best"${state.sort === 'best' ? ' selected' : ''}>Best discount</option><option value="saving"${state.sort === 'saving' ? ' selected' : ''}>Biggest saving $</option><option value="price"${state.sort === 'price' ? ' selected' : ''}>Lowest price</option><option value="name"${state.sort === 'name' ? ' selected' : ''}>A–Z</option></select></label>
    </div>
  </section>`;
}

export function listPage(deals, state, stores, compact) {
  const top = [...deals].sort((a, b) => b.discount - a.discount || saved(b) - saved(a)).slice(0, 3);
  const hero = compact ? '' : `<section class="hero">
    <div class="hero-heading"><div><span class="eyebrow">THE 2026 FIELD GUIDE</span><h1>Find the signal<br><em>in the sale.</em></h1></div><p>Hand-checked prices. Clear evidence.<br>No “deal” without the numbers.</p></div>
    <section class="top-picks" aria-label="Top picks"><div class="top-picks-title"><span>★</span> Top picks <small>by discount</small></div>
      ${top.map((deal) => `<a class="pick-row" href="#/deal/${encodeURIComponent(deal.id)}"><span>${escapeHTML(deal.title)}</span><span>${escapeHTML(deal.store)}</span><strong>${money(deal.price)}</strong><b>${deal.discount}% off</b></a>`).join('')}
    </section>
  </section>`;
  const stats = `<div class="results-bar"><strong id="result-count"></strong><span>Ranked by verified discount</span></div>`;
  return `${hero}${controls(state, stores)}${stats}<section id="deal-grid" class="deal-grid" aria-label="Deals"></section>`;
}

export function renderCards(deals) {
  if (!deals.length) return '<div class="empty-state"><span>◌</span><strong>No deals match those filters.</strong><p>Try a broader search or clear one of the filters.</p></div>';
  return deals.map((deal) => dealCard(deal, window.__beaconDeals)).join('');
}

export function detailPage(deal, deals) {
  const signalClass = deal.signal === 'new-low' ? 'new-low' : deal.signal;
  return `<a class="back-link" href="#/">← All 76 deals</a>
    <section class="detail-panel">
      <div class="detail-heading"><span class="category-tag">${escapeHTML(deal.category)}</span><span class="signal ${signalClass}">${signalNames[deal.signal]}</span></div>
      <h1>${escapeHTML(deal.title)}</h1>
      <p class="detail-store">${escapeHTML(deal.store)} <span>·</span> Black Friday 2026</p>
      <div class="detail-price"><strong>${money(deal.price)}</strong><span><s>${money(deal.was)}</s> usual price</span><b>${deal.discount}% off</b><span>You save ${money(saved(deal))}</span></div>
      ${comparisonLine(deal, deals, true)}
      <dl class="facts">
        <dt>Store</dt><dd>${escapeHTML(deal.store)}</dd>
        <dt>Category</dt><dd>${escapeHTML(deal.category)}</dd>
        <dt>Price</dt><dd>${money(deal.price)} sale · ${money(deal.was)} usual · ${deal.discount}% off</dd>
        <dt>Checked</dt><dd>${shortDate(deal.checked)}</dd>
        <dt>Signal</dt><dd><span class="signal ${signalClass}">${signalNames[deal.signal]}</span> — ${escapeHTML(deal.signalNote)}</dd>
        <dt>Source</dt><dd>${escapeHTML(deal.source)}</dd>
      </dl>
      <a class="store-button detail-button" href="${escapeHTML(deal.url)}" target="_blank" rel="noopener noreferrer">View at ${escapeHTML(deal.store)} <span aria-hidden="true">↗</span></a>
    </section>`;
}

export function notFound() {
  return '<a class="back-link" href="#/">← All deals</a><section class="empty-state"><strong>That deal is no longer on this board.</strong><p><a href="#/">Return to all deals</a></p></section>';
}
