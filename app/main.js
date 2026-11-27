// 黑五 Deal Finder：哈希路由 + 搜索/筛选/排序，全在本地运行，不发网络请求。
//   #/            列表页（搜索框、品类/商店/折扣筛选、排序）
//   #/deal/<id>   单条 deal 详情
// window.__shotReady 供截图脚本判断渲染完成。

import { deals } from "./data.js";
import { card, dealPage, list, missing, percentOff, saved } from "./views.js";

const app = document.getElementById("app");
const state = { q: "", cat: "All", store: "All", disc: 0, sort: "off" };

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (state.cat !== "All" && d.category !== state.cat) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (percentOff(d) < state.disc) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    off: (a, b) => percentOff(b) - percentOff(a),
    save: (a, b) => saved(b) - saved(a),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  };
  shown = shown.sort(by[state.sort] || by.off);
  const grid = app.querySelector("#grid");
  const count = app.querySelector("#count");
  if (grid) {
    grid.innerHTML = shown.length
      ? shown.map(card).join("")
      : '<p class="empty">No deal matches those filters. <button type="button" id="reset">Reset filters</button></p>';
    const reset = grid.querySelector("#reset");
    if (reset) reset.addEventListener("click", () => render());
  }
  if (count) count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
}

function wireChips(id, key, parse) {
  const box = app.querySelector(id);
  if (!box) return;
  box.addEventListener("click", (e) => {
    const btn = e.target.closest("button.chip");
    if (!btn) return;
    box.querySelectorAll(".chip").forEach((c) => c.classList.remove("on"));
    btn.classList.add("on");
    state[key] = parse ? parse(btn.dataset.v) : btn.dataset.v;
    applyFilters();
  });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Black Friday Deal Finder`;
    app.innerHTML = found ? dealPage(found) : missing();
  } else {
    document.title = "Black Friday Deal Finder — checked deals, honest verdicts";
    app.innerHTML = list(deals);
    const search = app.querySelector("#q");
    if (search) search.addEventListener("input", () => { state.q = search.value; applyFilters(); });
    const sort = app.querySelector("#sort");
    if (sort) sort.addEventListener("change", () => { state.sort = sort.value; applyFilters(); });
    wireChips("#f-cat", "cat");
    wireChips("#f-store", "store");
    wireChips("#f-disc", "disc", (v) => Number(v));
    applyFilters();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
