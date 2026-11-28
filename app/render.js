// Rendering for the deal finder: deal cards, the detail view and the small
// shared bits (verdict pills, price lines). It only builds HTML strings;
// main.js wires the events and puts the result on the page.

import { discountPct, savedAmount, money, VERDICT_LABELS } from './filters.js';
import { CHECKED_DAY } from './data.js';

export function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function verdictPill(verdict) {
  return `<span class="verdict verdict-${esc(verdict)}">${esc(VERDICT_LABELS[verdict] || verdict)}</span>`;
}

export function priceLine(deal) {
  const pct = discountPct(deal);
  return (
    `<div class="prices"><span class="sale">${money(deal.sale)}</span>` +
    `<span class="usual">${money(deal.usual)}</span>` +
    `<span class="off">−${pct}% · save ${money(savedAmount(deal))}</span></div>`
  );
}

export function checkedLine(deal) {
  return (
    `<p class="checked">Checked ${esc(CHECKED_DAY)} · ${esc(deal.source)}, ${esc(deal.sourceDate)}</p>`
  );
}

export function storeLink(deal) {
  return (
    `<a class="store-btn" href="${esc(deal.url)}" target="_blank" rel="noopener">` +
    `See it at ${esc(deal.store)} <span aria-hidden="true">↗</span></a>`
  );
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  return (
    `<article class="card" data-id="${esc(deal.id)}">` +
    `<div class="card-top"><span class="pct">−${pct}%</span>${verdictPill(deal.verdict)}` +
    `<span class="store">${esc(deal.store)}</span></div>` +
    `<h3><a href="#/deal/${esc(deal.id)}">${esc(deal.product)}</a></h3>` +
    `<p class="cat">${esc(deal.category)}</p>` +
    priceLine(deal) +
    `<p class="verdict-note">${esc(deal.verdictNote)}</p>` +
    checkedLine(deal) +
    `<div class="card-actions">${storeLink(deal)}` +
    `<a class="detail-link" href="#/deal/${esc(deal.id)}">Details</a></div>` +
    `</article>`
  );
}

export function dealGrid(deals) {
  if (!deals.length) {
    return (
      `<div class="empty"><h2>No deals match that search</h2>` +
      `<p>Try a different word, or clear the category and discount filters.</p></div>`
    );
  }
  return `<div class="grid">${deals.map(dealCard).join('')}</div>`;
}

export function alsoAtRows(deal) {
  if (!deal.alsoAt || !deal.alsoAt.length) return '';
  const rows = deal.alsoAt
    .map(
      (row) =>
        `<li><span class="also-store">${esc(row.store)}</span>` +
        `<span class="also-price">${money(row.sale)}</span>` +
        `<a href="${esc(row.url)}" target="_blank" rel="noopener">See it at ${esc(row.store)} ↗</a></li>`,
    )
    .join('');
  return (
    `<section class="also"><h2>Same bundle at other stores</h2>` +
    `<ul>${rows}</ul>` +
    `<p class="also-note">Prices checked ${esc(CHECKED_DAY)}; confirm at checkout.</p></section>`
  );
}

export function dealDetail(deal) {
  const pct = discountPct(deal);
  const saved = savedAmount(deal);
  return (
    `<section class="detail">` +
    `<p class="back"><a href="#/">← All deals</a></p>` +
    `<div class="detail-head"><span class="pct big">−${pct}%</span>${verdictPill(deal.verdict)}` +
    `<span class="store">${esc(deal.store)}</span></div>` +
    `<h2>${esc(deal.product)}</h2>` +
    `<p class="cat">${esc(deal.category)}</p>` +
    priceLine(deal) +
    `<dl class="math">` +
    `<div><dt>Sale price</dt><dd>${money(deal.sale)}</dd></div>` +
    `<div><dt>Usual price</dt><dd>${money(deal.usual)}</dd></div>` +
    `<div><dt>You save</dt><dd>${money(saved)} (${pct}%)</dd></div>` +
    `</dl>` +
    `<h2 class="sub">Is it really a deal?</h2>` +
    `<p class="verdict-note big">${esc(VERDICT_LABELS[deal.verdict] || deal.verdict)} — ${esc(deal.verdictNote)}</p>` +
    `<h2 class="sub">How this price was checked</h2>` +
    `<p>Checked ${esc(CHECKED_DAY)}. Sale and usual prices are the ones ${esc(deal.source)} ` +
    `published on ${esc(deal.sourceDate)} for this product at ${esc(deal.store)}. ` +
    `Prices change through Black Friday weekend, so confirm the price at checkout before buying.</p>` +
    `<div class="detail-actions">${storeLink(deal)}</div>` +
    alsoAtRows(deal) +
    `</section>`
  );
}
