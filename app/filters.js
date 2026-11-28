export const categories = [
  'Audio', 'TVs', 'Computing', 'Gaming', 'Home',
  'Kitchen', 'Beauty', 'Toys', 'Smart home',
];

export function selectDeals(deals, state) {
  const query = state.q.trim().toLocaleLowerCase();
  const minimum = Number(state.min) || 0;
  const found = deals.filter((deal) => {
    const text = `${deal.title} ${deal.store} ${deal.category}`.toLocaleLowerCase();
    return (!query || text.includes(query))
      && (!state.category || deal.category === state.category)
      && (!state.store || deal.store === state.store)
      && deal.discount >= minimum
      && (state.signal === 'all' || deal.signal === state.signal);
  });

  const compare = {
    best: (a, b) => b.discount - a.discount || (b.was - b.price) - (a.was - a.price) || a.title.localeCompare(b.title),
    saving: (a, b) => (b.was - b.price) - (a.was - a.price) || b.discount - a.discount,
    price: (a, b) => a.price - b.price || b.discount - a.discount,
    name: (a, b) => a.title.localeCompare(b.title) || a.store.localeCompare(b.store),
  };
  return found.sort(compare[state.sort] || compare.best);
}
