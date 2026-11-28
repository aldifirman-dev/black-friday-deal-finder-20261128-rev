import { checkedDate, money, percentOff, saved } from './format.js';
import { findDeals, listHash } from './filters.js';

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

function card(deal, deals) {
  const percent = percentOff(deal);
  const peers = deals.filter((item) => item.title === deal.title && item.id !== deal.id);
  const compare = peers.length
    ? `<p class="card-compare"><strong>Compare across stores</strong> · ${peers.map((peer) => `${escapeHTML(peer.store)} ${money(peer.price)}`).join(' · ')}</p>`
    : '';
  return `<article class="deal-card">
    <div class="card-top"><span class="category-label">${escapeHTML(deal.category)}</span><span class="store-label">${escapeHTML(deal.store)}</span></div>
    <h2><a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHTML(deal.title)}</a></h2>
    <div class="price-row"><strong class="sale-price">${money(deal.price)}</strong><s>${money(deal.was)}</s><span class="off-pill">${percent}% off</span></div>
    <p class="savings">You save <strong>${money(saved(deal))}</strong></p>
    <div class="signal signal-${escapeHTML(deal.signal)}"><span>${deal.signal === 'new-low' ? 'New low' : deal.signal === 'strong' ? 'Strong deal' : 'Routine sale'}</span><p>${escapeHTML(deal.signalNote)}</p></div>
    ${compare}
    <a class="store-button" href="${escapeHTML(deal.url)}" target="_blank" rel="noopener noreferrer">View at ${escapeHTML(deal.store)} <span aria-hidden="true">↗</span></a>
    <p class="checked">Checked ${escapeHTML(checkedDate(deal.checked))} UTC · ${escapeHTML(deal.source)}</p>
  </article>`;
}

function selectOptions(items, current, label) {
  return `<option value="">${label}</option>${items.map((item) => `<option value="${escapeHTML(item)}"${item === current ? ' selected' : ''}>${escapeHTML(item)}</option>`).join('')}`;
}

function filterMarkup(deals, filters) {
  const categories = [...new Set(deals.map((deal) => deal.category))].sort();
  const stores = [...new Set(deals.map((deal) => deal.store))].sort();
  return `<section class="filter-panel" aria-label="Deal filters">
    <label class="search-control"><span>Search deals</span><input id="search" type="search" value="${escapeHTML(filters.q)}" placeholder="Product, store, category" autocomplete="off"></label>
    <div class="filter-control category-control"><span>Category</span><div class="chips">${`<button class="chip${filters.category ? '' : ' active'}" type="button" data-category="">All</button>`}${categories.map((category) => `<button class="chip${filters.category === category ? ' active' : ''}" type="button" data-category="${escapeHTML(category)}">${escapeHTML(category)}</button>`).join('')}</div></div>
    <label class="filter-control"><span>Store</span><select id="store">${selectOptions(stores, filters.store, 'All stores')}</select></label>
    <label class="filter-control"><span>Minimum discount</span><select id="minimum">${[['', 'Any'], ['30', '30%+'], ['50', '50%+'], ['60', '60%+']].map(([value, name]) => `<option value="${value}"${filters.min === value ? ' selected' : ''}>${name}</option>`).join('')}</select></label>
    <label class="filter-control"><span>Deal signal</span><select id="signal">${[['', 'All signals'], ['new-low', 'New lows'], ['strong', 'Strong deals'], ['routine', 'Routine sales']].map(([value, name]) => `<option value="${value}"${filters.signal === value ? ' selected' : ''}>${name}</option>`).join('')}</select></label>
    <label class="filter-control sort-control"><span>Sort by</span><select id="sort">${[['discount', 'Best discount first'], ['saving', 'Biggest saving $'], ['price', 'Lowest price'], ['az', 'A–Z']].map(([value, name]) => `<option value="${value}"${filters.sort === value ? ' selected' : ''}>${name}</option>`).join('')}</select></label>
  </section>`;
}

export function renderResults(deals, filters) {
  const found = findDeals(deals, filters);
  const resultElement = document.getElementById('results');
  if (!resultElement) return;
  resultElement.innerHTML = `<div class="result-heading"><h2>Deals, best discount first</h2><span class="result-count">${found.length} ${found.length === 1 ? 'deal' : 'deals'}</span></div>
    ${found.length ? `<section class="deal-grid" aria-label="Deals">${found.map((deal) => card(deal, deals)).join('')}</section>` : `<div class="empty-state"><span class="empty-icon" aria-hidden="true">⌕</span><h3>No deals found</h3><p>Try a different search or relax one of your filters.</p></div>`}`;
}

export function listPage(deals, filters) {
  const picks = deals
    .filter((deal) => deal.signal !== 'routine')
    .sort((a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a))
    .slice(0, 3);
  const topPicks = `<section class="top-picks" aria-label="Top picks"><strong>Top picks</strong>${picks.map((deal) => `<a href="#/deal/${encodeURIComponent(deal.id)}"><span>${escapeHTML(deal.title)} — ${escapeHTML(deal.store)}</span><b>${money(deal.price)} · ${percentOff(deal)}% off</b></a>`).join('')}</section>`;
  return `${topPicks}
    ${filterMarkup(deals, filters)}
    <div id="results"></div>`;
}

function alsoAt(deal, deals) {
  const peers = deals.filter((item) => item.title === deal.title && item.id !== deal.id);
  if (!peers.length) return '';
  return `<section class="also-at"><h2>Also at</h2><p>Compare the same product at other listed stores.</p><div class="compare-list">${peers.map((peer) => `<a class="compare-row" href="#/deal/${encodeURIComponent(peer.id)}"><span>${escapeHTML(peer.store)}</span><strong>${money(peer.price)}</strong><span class="compare-off">${percentOff(peer)}% off</span><span class="compare-arrow" aria-hidden="true">→</span></a>`).join('')}</div></section>`;
}

export function detailPage(deal, deals) {
  return `<a class="back-link" href="#/">← All deals</a>
    <div class="detail-layout">
      <article class="detail-card">
        <div class="card-top"><span class="category-label">${escapeHTML(deal.category)}</span><span class="store-label">${escapeHTML(deal.store)}</span></div>
        <p class="eyebrow">The deal, without the noise</p><h1>${escapeHTML(deal.title)}</h1>
        <div class="detail-price"><strong>${money(deal.price)}</strong><s>${money(deal.was)}</s><span class="off-pill">${percentOff(deal)}% off</span></div>
        <p class="detail-saving">Save <strong>${money(saved(deal))}</strong> against the listed usual price.</p>
        <div class="signal signal-${escapeHTML(deal.signal)}"><span>${deal.signal === 'new-low' ? 'New low' : deal.signal === 'strong' ? 'Strong deal' : 'Routine sale'}</span><p>${escapeHTML(deal.signalNote)}</p></div>
        <a class="store-button" href="${escapeHTML(deal.url)}" target="_blank" rel="noopener noreferrer">View at ${escapeHTML(deal.store)} <span aria-hidden="true">↗</span></a>
        <dl class="facts">
          <div><dt>Product</dt><dd>${escapeHTML(deal.title)}</dd></div>
          <div><dt>Store</dt><dd>${escapeHTML(deal.store)}</dd></div>
          <div><dt>Category</dt><dd>${escapeHTML(deal.category)}</dd></div>
          <div><dt>Sale price</dt><dd>${money(deal.price)}</dd></div>
          <div><dt>Usual price</dt><dd>${money(deal.was)}</dd></div>
          <div><dt>Discount</dt><dd>${percentOff(deal)}% · saves ${money(saved(deal))}</dd></div>
          <div><dt>Checked</dt><dd>${escapeHTML(checkedDate(deal.checked))} UTC</dd></div>
          <div><dt>Source</dt><dd>${escapeHTML(deal.source)}</dd></div>
        </dl>
      </article>
      <aside>${alsoAt(deal, deals)}<div class="price-note"><span aria-hidden="true">✦</span><p>Prices move fast on Black Friday. Confirm the price and availability with the store before checkout.</p></div></aside>
    </div>`;
}

export function updateListHash(filters) {
  history.replaceState(null, '', listHash(filters));
}

export function missingPage() {
  return `<section class="empty-state not-found"><span class="empty-icon" aria-hidden="true">?</span><h1>Deal not found</h1><p>This address doesn't match one of today's listings.</p><a class="store-button" href="#/">Back to all deals</a></section>`;
}
