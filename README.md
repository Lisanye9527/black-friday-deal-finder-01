# Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Lisanye9527/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Lisanye9527/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A hand-checked Black Friday / Cyber Monday deal finder: 18 real deals across audio & video,
computers, gaming, home & kitchen and personal care, from Amazon, Walmart, Best Buy and Target.

## What the site does

- **Search** across every deal by product, store or category.
- **Filter** by category, by store, and by discount depth (25%+ / 40%+ / 50%+ off), and
  **sort** by percentage off, dollars saved, or price.
- **An honest verdict on every deal**, from the discount depth: *Real deal* at 40%+ off,
  *Good deal* at 25–40% off, *Modest cut* under 25% — plus exactly how much money you save.
- **A detail page for each deal** (`#/deal/<id>`) with the sale price, the usual price, the
  savings, a plain-language note, when the price was checked, what it was checked against,
  and a link out to the product at the store.
- Responsive card-grid layout that works on desktop Chrome and on a phone. The site is a
  plain static page (`app/index.html`, no build step) and makes **no network requests**:
  all data ships inside `app/`, and product art is drawn locally with CSS/SVG.

## Where the prices come from

Every deal was checked by hand on the **evening of 2026-11-27 (Beijing time)**: each source
page was opened and the sale price and usual price read from it. Deals without a stated
usual price were not included. [SOURCES.md](SOURCES.md) lists, deal by deal, the source
URL and the exact price wording that was read. Prices are Black Friday 2026 prices and can
change or sell out — the store page is the final word.

## Run it

```sh
node serve.ts            # serves app/ at http://localhost:8080
node main.ts             # copies app/ + screenshots/ to the output dir and writes dossier.json
```

`main.ts` needs Node 22 and uses only the standard library plus the vendored
`vendor/makefun-frontend.ts` (left byte-for-byte as shipped in the kit).
Screenshots in `screenshots/` are real renders of this site; `shots.json` records the
route and viewport for each one.
