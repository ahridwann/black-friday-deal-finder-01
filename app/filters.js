// Filtering and sorting for the deal finder. Every function here is pure:
// it takes the deal list and a state object and returns a new list, so the
// page can re-render from any combination of search, category, store,
// discount and sort without touching the data.

export function discountPct(deal) {
  if (!deal.usual || deal.usual <= 0) return 0;
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

export function savedAmount(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export const VERDICT_LABELS = {
  'new-low': 'New low',
  strong: 'Strong price',
  routine: 'Routine sale',
};

export const SORTS = [
  { id: 'best', label: 'Best deals first' },
  { id: 'saving', label: 'Biggest saving ($)' },
  { id: 'price-asc', label: 'Lowest price' },
  { id: 'price-desc', label: 'Highest price' },
  { id: 'new-low', label: 'New lows first' },
];

const VERDICT_RANK = { 'new-low': 0, strong: 1, routine: 2 };

export function sortDeals(deals, sortId) {
  const list = [...deals];
  switch (sortId) {
    case 'saving':
      return list.sort((a, b) => savedAmount(b) - savedAmount(a) || discountPct(b) - discountPct(a));
    case 'price-asc':
      return list.sort((a, b) => a.sale - b.sale || discountPct(b) - discountPct(a));
    case 'price-desc':
      return list.sort((a, b) => b.sale - a.sale || discountPct(b) - discountPct(a));
    case 'new-low':
      return list.sort(
        (a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || discountPct(b) - discountPct(a),
      );
    case 'best':
    default:
      return list.sort((a, b) => discountPct(b) - discountPct(a) || savedAmount(b) - savedAmount(a));
  }
}

// state: { q, category, store, minDiscount, sort }
export function applyFilters(deals, state) {
  const q = (state.q || '').trim().toLowerCase();
  let list = deals.filter((d) => {
    if (state.category && state.category !== 'All' && d.category !== state.category) return false;
    if (state.store && state.store !== 'All' && d.store !== state.store) return false;
    if (state.minDiscount && discountPct(d) < state.minDiscount) return false;
    if (q) {
      const hay = `${d.product} ${d.category} ${d.store} ${d.source}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  return sortDeals(list, state.sort || 'best');
}

export function countByCategory(deals) {
  const counts = {};
  for (const d of deals) counts[d.category] = (counts[d.category] || 0) + 1;
  return counts;
}

export function countByStore(deals) {
  const counts = {};
  for (const d of deals) counts[d.store] = (counts[d.store] || 0) + 1;
  return counts;
}

export function totalSavings(deals) {
  return deals.reduce((sum, d) => sum + savedAmount(d), 0);
}
