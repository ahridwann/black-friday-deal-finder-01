// Wiring for the deal finder: reads the hash route, keeps the filter state,
// renders the list or one deal's detail, and remembers the last sort and
// filters in localStorage so a shopper's view survives a reload.

import { DEALS, CATEGORIES, STORES, CHECKED_NOTE } from './data.js';
import {
  applyFilters,
  sortDeals,
  discountPct,
  totalSavings,
  countByCategory,
  countByStore,
  SORTS,
  money,
} from './filters.js';
import { dealGrid, dealDetail, esc } from './render.js';

const $ = (sel) => document.querySelector(sel);

const DEFAULT_STATE = { q: '', category: 'All', store: 'All', minDiscount: 0, sort: 'best' };

function loadStored() {
  try {
    const raw = localStorage.getItem('bf-deals-state');
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function readHash() {
  const hash = location.hash || '#/';
  const state = {};
  let detailId = null;
  if (hash.startsWith('#/deal/')) {
    detailId = decodeURIComponent(hash.slice(7).split('?')[0]);
  } else if (hash.startsWith('#/category/')) {
    state.category = decodeURIComponent(hash.slice(11).split('?')[0]);
  } else if (hash.startsWith('#/q/')) {
    state.q = decodeURIComponent(hash.slice(4).split('?')[0]);
  }
  const query = new URLSearchParams(hash.includes('?') ? hash.split('?')[1] : '');
  if (query.get('store')) state.store = query.get('store');
  if (query.get('min')) state.minDiscount = Number(query.get('min')) || 0;
  if (query.get('sort')) state.sort = query.get('sort');
  return { state, detailId };
}

function currentState() {
  const stored = loadStored();
  const { state: hashState } = readHash();
  return { ...DEFAULT_STATE, ...stored, ...hashState };
}

function saveState(state) {
  try {
    localStorage.setItem(
      'bf-deals-state',
      JSON.stringify({ sort: state.sort, category: state.category, store: state.store, minDiscount: state.minDiscount }),
    );
  } catch {
    // Private mode or disabled storage: the finder still works, it just forgets.
  }
}

function buildChips() {
  const counts = countByCategory(DEALS);
  const box = $('#category-chips');
  const chips = [{ label: 'All', value: 'All' }].concat(
    CATEGORIES.filter((c) => counts[c]).map((c) => ({ label: `${c} (${counts[c]})`, value: c })),
  );
  box.innerHTML = chips
    .map(
      (c) =>
        `<button type="button" class="chip" data-category="${esc(c.value)}">${esc(c.label)}</button>`,
    )
    .join('');
}

function buildStoreOptions() {
  const counts = countByStore(DEALS);
  const sel = $('#store-filter');
  sel.innerHTML =
    `<option value="All">All stores (${DEALS.length})</option>` +
    STORES.filter((s) => counts[s])
      .map((s) => `<option value="${esc(s)}">${esc(s)} (${counts[s]})</option>`)
      .join('');
}

function buildDiscountOptions() {
  const sel = $('#discount-filter');
  sel.innerHTML = [
    [0, 'Any discount'],
    [20, '20% off or more'],
    [30, '30% off or more'],
    [40, '40% off or more'],
    [50, '50% off or more'],
  ]
    .map(([v, label]) => `<option value="${v}">${esc(label)}</option>`)
    .join('');
}

function buildSortOptions() {
  $('#sort-select').innerHTML = SORTS.map(
    (s) => `<option value="${esc(s.id)}">${esc(s.label)}</option>`,
  ).join('');
}

function renderStats() {
  const best = sortDeals(DEALS, 'best')[0];
  $('#stat-deals').textContent = String(DEALS.length);
  $('#stat-stores').textContent = String(STORES.length);
  $('#stat-saved').textContent = money(Math.round(totalSavings(DEALS)));
  $('#stat-best').textContent = `−${discountPct(best)}%`;
}

function render(state, detailId) {
  const main = $('#results');
  if (detailId) {
    $('#result-line').textContent = '';
    const deal = DEALS.find((d) => d.id === detailId);
    main.innerHTML = deal
      ? dealDetail(deal)
      : `<div class="empty"><h2>That deal is gone</h2><p><a href="#/">Back to all deals</a></p></div>`;
    document.title = deal ? `${deal.product} — Black Friday Deal Finder` : 'Black Friday Deal Finder';
    window.scrollTo(0, 0);
    return;
  }
  const list = applyFilters(DEALS, state);
  const active = [];
  if (state.q) active.push(`“${state.q}”`);
  if (state.category !== 'All') active.push(state.category);
  if (state.store !== 'All') active.push(state.store);
  if (state.minDiscount) active.push(`${state.minDiscount}% off or more`);
  $('#result-line').textContent =
    list.length === DEALS.length
      ? `${DEALS.length} deals, best first`
      : `${list.length} of ${DEALS.length} deals${active.length ? ' — ' + active.join(' · ') : ''}`;
  main.innerHTML = dealGrid(list);
  document.title = `Black Friday Deal Finder — ${DEALS.length} checked deals`;
}

function syncControls(state) {
  $('#search').value = state.q || '';
  $('#store-filter').value = state.store;
  $('#discount-filter').value = String(state.minDiscount);
  $('#sort-select').value = state.sort;
  document.querySelectorAll('#category-chips .chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.category === state.category);
  });
}

function rerender() {
  const { state, detailId } = readHash();
  const merged = { ...currentState(), ...state };
  if (!detailId) saveState(merged);
  syncControls(merged);
  render(merged, detailId);
}

function init() {
  $('#checked-note').textContent = CHECKED_NOTE;
  buildChips();
  buildStoreOptions();
  buildDiscountOptions();
  buildSortOptions();
  renderStats();

  $('#search').addEventListener('input', (e) => {
    const { state } = readHash();
    const merged = { ...currentState(), ...state, q: e.target.value };
    render(merged, null);
  });
  $('#search').addEventListener('change', (e) => {
    location.hash = e.target.value.trim() ? `#/q/${encodeURIComponent(e.target.value.trim())}` : '#/';
  });
  $('#category-chips').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    location.hash = chip.dataset.category === 'All' ? '#/' : `#/category/${encodeURIComponent(chip.dataset.category)}`;
  });
  $('#store-filter').addEventListener('change', (e) => {
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    if (e.target.value === 'All') params.delete('store');
    else params.set('store', e.target.value);
    const base = location.hash.split('?')[0] || '#/';
    location.hash = base + (params.toString() ? `?${params}` : '');
  });
  $('#discount-filter').addEventListener('change', (e) => {
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    if (Number(e.target.value) === 0) params.delete('min');
    else params.set('min', e.target.value);
    const base = location.hash.split('?')[0] || '#/';
    location.hash = base + (params.toString() ? `?${params}` : '');
  });
  $('#sort-select').addEventListener('change', (e) => {
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    if (e.target.value === 'best') params.delete('sort');
    else params.set('sort', e.target.value);
    const base = location.hash.split('?')[0] || '#/';
    location.hash = base + (params.toString() ? `?${params}` : '');
  });
  $('#clear-filters').addEventListener('click', () => {
    try {
      localStorage.removeItem('bf-deals-state');
    } catch {
      // ignore
    }
    location.hash = '#/';
  });

  window.addEventListener('hashchange', rerender);
  rerender();
}

init();
