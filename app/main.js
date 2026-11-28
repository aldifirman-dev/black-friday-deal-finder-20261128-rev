import { deals } from './data.js';
import { selectDeals } from './filters.js';
import { money } from './format.js';
import { detailPage, listPage, notFound, renderCards } from './views.js';

const app = document.querySelector('#app');
const stats = document.querySelector('#stats');
const stores = [...new Set(deals.map((deal) => deal.store))].sort();
const average = Math.round(deals.reduce((sum, deal) => sum + deal.discount, 0) / deals.length);
const totalSaved = deals.reduce((sum, deal) => sum + deal.was - deal.price, 0);
window.__beaconDeals = deals;
window.__shotReady = false;

stats.innerHTML = `<span><b>${deals.length}</b> deals</span><span><b>${average}%</b> avg. off</span><span><b>${money(totalSaved)}</b> saved vs. list</span>`;

function readState() {
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  return {
    q: params.get('q') || '',
    category: params.get('category') || '',
    store: params.get('store') || '',
    min: params.get('min') || '0',
    signal: params.get('signal') || 'all',
    sort: params.get('sort') || 'best',
  };
}

function writeState(state, compact) {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.category) params.set('category', state.category);
  if (state.store) params.set('store', state.store);
  if (state.min !== '0') params.set('min', state.min);
  if (state.signal !== 'all') params.set('signal', state.signal);
  if (state.sort !== 'best') params.set('sort', state.sort);
  if (compact) params.set('compact', '1');
  const query = params.toString();
  history.replaceState(null, '', `#/${query ? `?${query}` : ''}`);
}

function updateResults(state) {
  const visible = selectDeals(deals, state);
  const count = document.querySelector('#result-count');
  const grid = document.querySelector('#deal-grid');
  if (!count || !grid) return;
  count.textContent = `${visible.length} ${visible.length === 1 ? 'deal' : 'deals'}`;
  grid.innerHTML = renderCards(visible);
}

function render() {
  window.__shotReady = false;
  const route = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (route) {
    let id = '';
    try {
      id = decodeURIComponent(route[1]);
    } catch {
      id = '';
    }
    const deal = deals.find((item) => item.id === id);
    app.innerHTML = deal ? detailPage(deal, deals) : notFound();
    document.title = `${deal ? deal.title : 'Not found'} | Bargain Beacon`;
  } else {
    const state = readState();
    const compact = new URLSearchParams(location.hash.split('?')[1] || '').get('compact') === '1';
    app.innerHTML = listPage(deals, state, stores, compact);
    updateResults(state);
    document.title = 'Bargain Beacon — Black Friday 2026';
  }
  window.scrollTo(0, 0);
  requestAnimationFrame(() => { window.__shotReady = true; });
}

app.addEventListener('input', (event) => {
  if (event.target.id !== 'search') return;
  const state = readState();
  state.q = event.target.value;
  const compact = new URLSearchParams(location.hash.split('?')[1] || '').get('compact') === '1';
  writeState(state, compact);
  updateResults(state);
});

app.addEventListener('change', (event) => {
  const ids = { 'store-filter': 'store', 'min-filter': 'min', 'signal-filter': 'signal', 'sort-filter': 'sort' };
  const key = ids[event.target.id];
  if (!key) return;
  const state = readState();
  state[key] = event.target.value;
  const compact = new URLSearchParams(location.hash.split('?')[1] || '').get('compact') === '1';
  writeState(state, compact);
  updateResults(state);
});

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  const state = readState();
  state.category = button.dataset.category;
  const compact = new URLSearchParams(location.hash.split('?')[1] || '').get('compact') === '1';
  writeState(state, compact);
  render();
});

window.addEventListener('hashchange', render);
render();
