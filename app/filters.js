import { percentOff, saved } from './format.js';

export const DEFAULT_FILTERS = Object.freeze({
  q: '',
  category: '',
  store: '',
  min: '',
  signal: '',
  sort: 'discount',
  compact: false,
});

export function parseListHash(hash) {
  const query = hash.startsWith('#/?') ? hash.slice(3) : '';
  const params = new URLSearchParams(query);
  return {
    q: params.get('q') ?? '',
    category: params.get('category') ?? '',
    store: params.get('store') ?? '',
    min: params.get('min') ?? '',
    signal: params.get('signal') ?? '',
    sort: params.get('sort') ?? 'discount',
    compact: params.get('compact') === '1',
  };
}

export function listHash(filters) {
  const params = new URLSearchParams();
  for (const key of ['q', 'category', 'store', 'min', 'signal', 'sort']) {
    const value = filters[key];
    if (value && !(key === 'sort' && value === 'discount')) params.set(key, value);
  }
  if (filters.compact) params.set('compact', '1');
  const query = params.toString();
  return `#/${query ? `?${query}` : ''}`;
}

export function findDeals(deals, filters) {
  const query = filters.q.trim().toLocaleLowerCase();
  const minimum = Number(filters.min) || 0;
  const found = deals.filter((deal) => {
    const searchable = `${deal.title} ${deal.store} ${deal.category}`.toLocaleLowerCase();
    return (!query || searchable.includes(query))
      && (!filters.category || deal.category === filters.category)
      && (!filters.store || deal.store === filters.store)
      && percentOff(deal) >= minimum
      && (!filters.signal || deal.signal === filters.signal);
  });

  const compareText = (a, b) => a.title.localeCompare(b.title) || a.store.localeCompare(b.store);
  return found.sort((a, b) => {
    if (filters.sort === 'saving') return saved(b) - saved(a) || compareText(a, b);
    if (filters.sort === 'price') return a.price - b.price || compareText(a, b);
    if (filters.sort === 'az') return compareText(a, b);
    return percentOff(b) - percentOff(a) || saved(b) - saved(a) || compareText(a, b);
  });
}
