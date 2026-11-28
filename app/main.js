import { deals } from './data.js';
import { checkedDate, money, percentOff, saved } from './format.js';
import { DEFAULT_FILTERS, parseListHash } from './filters.js';
import { detailPage, listPage, missingPage, renderResults, updateListHash } from './views.js';

const app = document.getElementById('app');
const stats = document.getElementById('stats');
let filters = { ...DEFAULT_FILTERS };

function updateStats() {
  const average = Math.round(deals.reduce((total, deal) => total + percentOff(deal), 0) / deals.length);
  const savings = deals.reduce((total, deal) => total + saved(deal), 0);
  stats.innerHTML = `<div><strong>${deals.length}</strong><span>deals checked</span></div><div><strong>${average}%</strong><span>average discount</span></div><div><strong>${money(savings)}</strong><span>potential savings</span></div>`;
}

function readyAfterPaint() {
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
}

function bindFilters() {
  const search = document.getElementById('search');
  search.addEventListener('input', () => {
    window.__shotReady = false;
    filters.q = search.value;
    updateListHash(filters);
    renderResults(deals, filters);
    readyAfterPaint();
  });
  document.getElementById('store').addEventListener('change', (event) => {
    filters.store = event.currentTarget.value;
    updateListHash(filters);
    render();
  });
  document.getElementById('minimum').addEventListener('change', (event) => {
    filters.min = event.currentTarget.value;
    updateListHash(filters);
    render();
  });
  document.getElementById('signal').addEventListener('change', (event) => {
    filters.signal = event.currentTarget.value;
    updateListHash(filters);
    render();
  });
  document.getElementById('sort').addEventListener('change', (event) => {
    filters.sort = event.currentTarget.value;
    updateListHash(filters);
    render();
  });
  app.querySelectorAll('[data-category]').forEach((button) => {
    button.addEventListener('click', () => {
      filters.category = button.dataset.category;
      updateListHash(filters);
      render();
    });
  });
}

function render() {
  window.__shotReady = false;
  updateStats();
  const detailMatch = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (detailMatch) {
    document.body.classList.remove('compact-mode');
    let id = '';
    try {
      id = decodeURIComponent(detailMatch[1]);
    } catch {
      id = '';
    }
    const deal = deals.find((item) => item.id === id);
    document.title = `${deal ? deal.title : 'Not found'} | Bargain Beacon`;
    app.innerHTML = deal ? detailPage(deal, deals) : missingPage();
    window.scrollTo(0, 0);
    readyAfterPaint();
    return;
  }

  filters = parseListHash(location.hash);
  document.body.classList.toggle('compact-mode', filters.compact);
  document.title = 'Bargain Beacon — Black Friday 2026';
  app.innerHTML = listPage(deals, filters);
  renderResults(deals, filters);
  bindFilters();
  window.scrollTo(0, 0);
  readyAfterPaint();
}

window.__shotReady = false;
window.addEventListener('hashchange', render);
render();
