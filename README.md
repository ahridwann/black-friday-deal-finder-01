# Black Friday Deal Finder

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/ahridwann/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/ahridwann/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A Black Friday and Cyber Monday deal finder: 32 deals at Amazon, Best Buy and
Walmart, each price checked on 28 Nov 2026 against the store or a deals
roundup that names the store. Every card shows the product, store, sale price,
usual price, discount and saving, when the price was checked and where, plus an
honest verdict — new low, strong price or routine sale — with the evidence for
it. Search and filters by category, store and discount all work, deals sort
best-first, and the same product is compared across stores where it is listed
at more than one.

## Run it

```sh
python3 -m http.server 8101 --directory app
```

Then open http://localhost:8101/ — desktop and phone layouts both work, and
the page loads nothing from the network.

## How prices were checked

Prices were read on 28 Nov 2026 from the deals roundups named on each card
(9to5Toys, Popular Science, Mashable, 2nd Shift, Product Bible), each naming
the store, and each store link opens that product at that store. Prices change
through Black Friday weekend, so the site says to confirm at checkout.

## Entry

Built for the [make.fun Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01).
Referral code: `kc98nxwf`.
