// 页面 HTML 生成：列表（搜索 + 品类/商店/折扣筛选 + 排序）与详情页。
// 所有数据值先转义再进页面；商品图是内联 SVG 占位块（按品类画图标 + 首字母），不加载任何外部资源。

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const usd = (n) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.usualPrice) * 100);
export const saved = (d) => d.usualPrice - d.price;

// 「是否真优惠」信号：按折扣深度分档
export function verdict(d) {
  const p = percentOff(d);
  if (p >= 40) return { cls: "hot", label: "Real deal", hint: "Deep cut — 40% or more off the usual price." };
  if (p >= 25) return { cls: "good", label: "Good deal", hint: "A solid 25-40% off the usual price." };
  return { cls: "ok", label: "Modest cut", hint: "Under 25% off — fine if you need it now, but not a doorbuster." };
}

const ICONS = {
  "Audio & Video": '<path d="M4 10v4h3l5 4V6l-5 4H4z" fill="currentColor"/><path d="M15 9a4 4 0 0 1 0 6M17.5 6.5a8 8 0 0 1 0 11" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  Computers: '<rect x="3" y="5" width="18" height="11" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M2 20h20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  Gaming: '<rect x="2.5" y="8" width="19" height="9" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 11v3M6.5 12.5h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="11.8" r="1.1" fill="currentColor"/><circle cx="18.2" cy="14" r="1.1" fill="currentColor"/>',
  "Home & Kitchen": '<path d="M4 11 12 4l8 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M6.5 10v9h11v-9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  "Personal Care": '<path d="M12 3c2 3.5 5 5.6 5 9a5 5 0 0 1-10 0c0-3.4 3-5.5 5-9z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
};

const TINTS = {
  "Audio & Video": "#ff7a1a",
  Computers: "#4da3ff",
  Gaming: "#b78cff",
  "Home & Kitchen": "#2fbf71",
  "Personal Care": "#ff6d9d",
};

export function art(d, big) {
  const icon = ICONS[d.category] || ICONS["Home & Kitchen"];
  const tint = TINTS[d.category] || "#ff7a1a";
  const letter = escape(d.title.replace(/^(The|A) /, "").charAt(0));
  return `<div class="art${big ? " art-big" : ""}" style="--tint:${tint}" aria-hidden="true">
<svg viewBox="0 0 24 24" class="art-icon">${icon}</svg>
<span class="art-letter">${letter}</span>
<span class="art-cat">${escape(d.category)}</span>
</div>`;
}

export function card(d) {
  const v = verdict(d);
  return `<article class="card">
<a class="card-main" href="#/deal/${encodeURIComponent(d.id)}">
${art(d)}
<div class="card-body">
<div class="card-top"><span class="badge-off">-${percentOff(d)}%</span><span class="verdict ${v.cls}">${v.label}</span></div>
<h3>${escape(d.title)}</h3>
<p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
<p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.usualPrice)}</s></p>
<p class="save">You save ${usd(saved(d))}</p>
</div>
</a>
<a class="store-link" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} &#8599;</a>
</article>`;
}

export function list(deals) {
  const cats = [...new Set(deals.map((d) => d.category))].sort();
  const stores = [...new Set(deals.map((d) => d.store))].sort();
  const totalSave = deals.reduce((a, d) => a + saved(d), 0);
  return `<section class="hero">
<h1>Black Friday Deal Finder</h1>
<p class="tagline">${deals.length} deals, every price checked by hand against a published source on the evening of Nov 27, 2026 (Beijing time). No scraped feeds, no made-up prices — each card shows the usual price, what you save, and an honest verdict.</p>
<p class="hero-stats"><span><strong>${deals.length}</strong> deals</span><span><strong>${cats.length}</strong> categories</span><span><strong>${stores.length}</strong> stores</span><span><strong>${usd(totalSave)}</strong> total savings on the board</span></p>
</section>
<section class="controls" aria-label="Search and filters">
<label class="search">Search deals
<input id="q" type="search" placeholder="Try &quot;Sony&quot;, &quot;vacuum&quot;, &quot;PS5&quot;..." autocomplete="off">
</label>
<div class="filter-row">
<fieldset><legend>Category</legend><div class="chips" id="f-cat">
<button type="button" class="chip on" data-v="All">All</button>
${cats.map((c) => `<button type="button" class="chip" data-v="${escape(c)}">${escape(c)}</button>`).join("")}
</div></fieldset>
<fieldset><legend>Store</legend><div class="chips" id="f-store">
<button type="button" class="chip on" data-v="All">All</button>
${stores.map((s) => `<button type="button" class="chip" data-v="${escape(s)}">${escape(s)}</button>`).join("")}
</div></fieldset>
<fieldset><legend>Discount</legend><div class="chips" id="f-disc">
<button type="button" class="chip on" data-v="0">Any</button>
<button type="button" class="chip" data-v="25">25%+ off</button>
<button type="button" class="chip" data-v="40">40%+ off</button>
<button type="button" class="chip" data-v="50">50%+ off</button>
</div></fieldset>
<label class="sort">Sort
<select id="sort">
<option value="off">Biggest % off</option>
<option value="save">Biggest $ saved</option>
<option value="low">Price: low to high</option>
<option value="high">Price: high to low</option>
</select></label>
</div>
<p class="count" id="count" role="status"></p>
</section>
<section class="grid" id="grid"></section>
<section class="how">
<h2>How the verdict works</h2>
<p><span class="verdict hot">Real deal</span> means 40% or more off the usual price. <span class="verdict good">Good deal</span> is 25-40% off. <span class="verdict ok">Modest cut</span> is under 25% — listed because the product is popular, not because the discount is dramatic. Prices can move fast on Black Friday weekend; always confirm on the store page before you pay.</p>
</section>`;
}

export function dealPage(d) {
  const v = verdict(d);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
${art(d, true)}
<div class="detail-body">
<div class="card-top"><span class="badge-off big">-${percentOff(d)}%</span><span class="verdict ${v.cls}">${v.label}</span></div>
<h1>${escape(d.title)}</h1>
<p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
<p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.usualPrice)}</s></p>
<p class="save">You save ${usd(saved(d))} (${percentOff(d)}% off the usual price)</p>
<p class="verdict-note">${escape(v.hint)}</p>
<p class="note">${escape(d.note)}</p>
<dl class="facts">
<dt>Store</dt><dd>${escape(d.store)}</dd>
<dt>Category</dt><dd>${escape(d.category)}</dd>
<dt>Sale price</dt><dd>${usd(d.price)}</dd>
<dt>Usual price</dt><dd>${usd(d.usualPrice)}</dd>
<dt>Discount</dt><dd>${percentOff(d)}% off — you save ${usd(saved(d))}</dd>
<dt>Price checked</dt><dd>${escape(d.checkedAt)}</dd>
<dt>Checked against</dt><dd>${escape(d.source)}</dd>
</dl>
<p><a class="cta" href="${escape(d.url)}" rel="noopener" target="_blank">View this deal at ${escape(d.store)} &#8599;</a></p>
<p class="fineprint">Store link opens the store's own search/product page for this item. Prices were checked at the time above and may have changed — the store page is the final word.</p>
</div>
</article>`;
}

export function missing() {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
