// Apoorva Handlooms dashboard. Data comes from data/*.csv and markdown folders listed in manifest.json.
const LAUNCH = new Date("2027-03-01T00:00:00+05:30");
const DAY = 864e5;
const $ = (s, el = document) => el.querySelector(s);
let manifest, tables = {}, charts = [];

// ---------- helpers ----------
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const num = (v) => (Number.isFinite(+v) && String(v ?? "").trim() !== "" ? +v : 0);
const has = (v) => String(v ?? "").trim() !== "" && Number.isFinite(+v);
const sum = (rows, f) => rows.reduce((a, r) => a + (typeof f === "function" ? f(r) : num(r[f])), 0);
const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const lakh = (n) => "₹" + (n / 1e5).toFixed(n % 1e5 ? 2 : 1).replace(/\.?0+$/, "") + "L";
const pct = (x, d = 1) => (x * 100).toFixed(d) + "%";
const T = (name) => tables[name] || [];
const today = () => new Date(new Date().toDateString());
const daysTo = (d) => Math.ceil((d - new Date()) / DAY);
const isDone = (r) => String(r.status).toLowerCase() === "done";
const overdue = (r) => !isDone(r) && r.due && new Date(r.due) < today();
const fmtDate = (s) => (s ? new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");
const label = (f) => f.replace(".csv", "").replace(/_/g, " ");
const docTitle = (d) => d.split("/").pop().replace(".md", "").replace(/^\d+-/, "").replace(/-/g, " ");
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

async function loadCsv(name) {
  const text = await (await fetch(`data/${name}`)).text();
  return Papa.parse(text, { header: true, skipEmptyLines: true }).data;
}

// ---------- charts ----------
function chart(canvas, config) {
  Chart.defaults.color = css("--muted");
  Chart.defaults.borderColor = css("--line");
  Chart.defaults.font.family = "system-ui, sans-serif";
  const c = new Chart(canvas, config);
  charts.push(c);
  return c;
}
const money = { callback: (v) => (Math.abs(v) >= 1e4 ? lakh(v) : inr(v)) };
const moneyTip = { callbacks: { label: (c) => `${c.dataset.label ? c.dataset.label + ": " : ""}${Array.isArray(c.raw) ? c.raw.map(inr).join(" – ") : inr(c.raw)}` } };
const bar = (extra = {}) => ({ borderRadius: 4, borderSkipped: "start", maxBarThickness: 36, ...extra });

// ---------- shared UI ----------
const stat = (value, text, cls = "") => `<div class="card stat ${cls}"><b>${value}</b>${text}</div>`;
const meter = (x, max = 1) => `<span class="meter"><i style="width:${Math.max(0, Math.min(100, (x / (max || 1)) * 100))}%"></i></span>`;
const chip = (status) => {
  const s = String(status || "todo").toLowerCase();
  const cls = s === "done" ? "ok" : s.includes("progress") ? "warn" : "";
  return `<span class="chip ${cls}">${esc(status || "todo")}</span>`;
};
const link = (group, item, text) => `<a href="#${encodeURIComponent(group)}/${item}">${esc(text)}</a>`;

function taskList(goal, limit = 8) {
  const rows = T("tasks.csv").filter((t) => !goal || t.goal === goal).sort((a, b) => (a.due || "").localeCompare(b.due || ""));
  const open = rows.filter((t) => !isDone(t));
  const done = rows.length - open.length;
  const head = `<h3>${goal ? goal + " tasks" : "Next up"} <small>${done}/${rows.length} done</small></h3>`;
  if (!open.length) return `<div class="card">${head}<p>All done.</p></div>`;
  const li = open.slice(0, limit).map((t) => `
    <tr class="${overdue(t) ? "late" : ""}"><td class="nowrap">${fmtDate(t.due)}${overdue(t) ? ' <span class="chip bad">overdue</span>' : ""}</td>
    <td>${esc(t.task)}</td>${goal ? "" : `<td>${esc(t.goal)}</td>`}<td>${chip(t.status)}</td></tr>`).join("");
  return `<div class="card">${head}<div class="tablewrap"><table>${li}</table></div>
    ${open.length > limit ? `<p class="muted">${open.length - limit} more in ${link("Data", "data/tasks.csv", "tasks.csv")}</p>` : ""}</div>`;
}

function checks(items) {
  return `<ul class="checks">${items.map(([ok, text]) => `<li class="${ok ? "ok" : "bad"}"><span>${ok ? "✓" : "!"}</span>${text}</li>`).join("")}</ul>`;
}

// Interactive table: filter box and click-to-sort headers.
function dataTable(rows, { filter = true } = {}) {
  if (!rows.length) return "<p class='muted'>No rows yet. Add them to the CSV and push.</p>";
  const id = "t" + Math.random().toString(36).slice(2, 8);
  setTimeout(() => {
    const root = document.getElementById(id);
    if (!root) return;
    const cols = Object.keys(rows[0]);
    let sortCol = null, dir = 1, q = "";
    const draw = () => {
      let r = rows.filter((x) => !q || cols.some((c) => String(x[c] ?? "").toLowerCase().includes(q)));
      if (sortCol) {
        const numeric = r.every((x) => !String(x[sortCol] ?? "").trim() || has(x[sortCol]));
        r = [...r].sort((a, b) => (numeric ? num(a[sortCol]) - num(b[sortCol]) : String(a[sortCol] ?? "").localeCompare(String(b[sortCol] ?? ""))) * dir);
      }
      $("table", root).innerHTML =
        `<thead><tr>${cols.map((c) => `<th data-c="${esc(c)}" class="sort">${esc(c)}${c === sortCol ? (dir > 0 ? " ▲" : " ▼") : ""}</th>`).join("")}</tr></thead>` +
        `<tbody>${r.map((x) => `<tr class="${isDone(x) ? "done" : overdue(x) ? "late" : ""}">${cols.map((c) => `<td class="${has(x[c]) ? "num" : ""}">${esc(x[c])}</td>`).join("")}</tr>`).join("")}</tbody>`;
      $(".count", root).textContent = `${r.length} of ${rows.length} rows`;
    };
    root.addEventListener("click", (e) => {
      const c = e.target.closest("th")?.dataset.c;
      if (!c) return;
      dir = sortCol === c ? -dir : 1;
      sortCol = c;
      draw();
    });
    $("input", root)?.addEventListener("input", (e) => { q = e.target.value.toLowerCase(); draw(); });
    draw();
  });
  return `<div id="${id}">${filter ? `<div class="tools"><input type="search" placeholder="Filter rows…" aria-label="Filter rows"><span class="count muted"></span></div>` : '<span class="count" hidden></span>'}<div class="tablewrap"><table></table></div></div>`;
}

function sourceFooter(path) {
  const upd = manifest.updated?.[path];
  const edit = manifest.repo ? `<a href="https://github.com/${manifest.repo}/edit/main/${path}" target="_blank" rel="noopener">Edit on GitHub</a>` : "";
  return `<p class="foot muted">${esc(path)}${upd ? ` · updated ${fmtDate(upd)}` : ""}${edit ? " · " + edit : ""}</p>`;
}

// ---------- calculations ----------
function profitModel(o = {}) {
  const pricing = T("pricing.csv");
  const fixed = o.fixed ?? sum(T("operating_costs.csv"), "monthly");
  const markup = o.markup ?? (pricing.length ? sum(pricing, "markup_pct") / pricing.length : 45);
  const discount = o.discount ?? (pricing.length ? sum(pricing, "discount_pct") / pricing.length : 5);
  const gm = 1 - 1 / ((1 + markup / 100) * (1 - discount / 100));
  const breakeven = gm > 0 ? fixed / gm : Infinity;
  return { fixed, markup, discount, gm, breakeven };
}

function bestQuotes() {
  const best = {};
  T("quotes.csv").forEach((q) => {
    if (!has(q.quote_per_piece)) return;
    const k = q.product;
    best[k] ??= { min: Infinity, n: 0 };
    best[k].min = Math.min(best[k].min, num(q.quote_per_piece));
    best[k].n++;
  });
  return best;
}

const flashKey = "flashcards";
const flashKnown = () => store.get(flashKey, {});

// ---------- views ----------
function overview() {
  const tasks = T("tasks.csv");
  const budget = T("budget.csv");
  const planned = sum(budget, "planned");
  const spent = sum(budget, "actual");
  const late = tasks.filter(overdue).length;
  const pm = profitModel();
  const known = flashKnown();
  const cards = T("flashcards.csv");
  const knownN = cards.filter((c) => known[c.question]).length;
  const ql = T("quality_log.csv");
  const checked = sum(ql, "pieces_checked");
  const rejected = sum(ql, "pieces_rejected");
  const cal = T("marketing_calendar.csv");
  const comp = T("competitors.csv");
  const visited = comp.filter((c) => (c.status || "").toLowerCase() === "visited" || c.visited).length;
  const reserve = sum(budget.filter((r) => r.kind === "reserve"), "planned");
  const metric = {
    Knowledge: `${knownN}/${cards.length} flashcards known`,
    Budget: `${lakh(planned)} planned · reserve ${pct(reserve / (planned || 1))}`,
    Quality: ql.length ? `${ql.length} inspections · ${pct(rejected / (checked || 1))} rejected` : "No inspections logged yet",
    Profit: `Break-even ≈ ${lakh(pm.breakeven)} sales / month`,
    Marketing: `${cal.filter(isDone).length}/${cal.length} actions done`,
    Competition: `${visited}/${comp.length} competitors visited`,
  };
  const goalCards = Object.keys(metric).map((g) => {
    const gt = tasks.filter((t) => t.goal === g);
    const d = gt.filter(isDone).length;
    const next = gt.filter((t) => !isDone(t)).sort((a, b) => a.due.localeCompare(b.due))[0];
    return `<a class="card goal" href="#${g}/dash"><h3>${g}</h3><p class="metric">${metric[g]}</p>
      ${meter(d, gt.length)}<p class="muted small">${d}/${gt.length} tasks${next ? ` · next: ${esc(next.task)} (${fmtDate(next.due)})` : ""}</p></a>`;
  }).join("");
  const warns = manifest.warnings?.length
    ? `<div class="card warnbox"><h3>Data checks</h3>${checks(manifest.warnings.map((w) => [false, esc(w)]))}</div>` : "";
  $("#view").innerHTML = `
    <div class="stats">
      ${stat(Math.max(0, daysTo(LAUNCH)), "days to launch")}
      ${stat(`${tasks.filter(isDone).length}/${tasks.length}`, "tasks done")}
      ${stat(late, "tasks overdue", late ? "alert" : "")}
      ${stat(lakh(planned), "planned budget")}
      ${stat(inr(spent), "spent so far")}
    </div>
    ${warns}
    <h2>Goals</h2>
    <div class="goals">${goalCards}</div>
    ${taskList(null, 8)}`;
}

function budgetView() {
  const b = T("budget.csv");
  const planned = sum(b, "planned");
  const actual = sum(b, "actual");
  const byKind = {}, byCat = {};
  b.forEach((r) => {
    byKind[r.kind || "other"] = (byKind[r.kind || "other"] || 0) + num(r.planned);
    byCat[r.category] ??= { p: 0, a: 0 };
    byCat[r.category].p += num(r.planned);
    byCat[r.category].a += num(r.actual);
  });
  const stock = byKind.stock || 0, reserve = byKind.reserve || 0;
  const inv = T("inventory_plan.csv");
  const invSum = sum(inv, "budget"), shares = sum(inv, "share_pct");
  const sc = T("budget_scenarios.csv");
  const scCols = sc.length ? Object.keys(sc[0]).filter((c) => c !== "item") : [];
  const scTot = Object.fromEntries(scCols.map((c) => [c, sum(sc, c)]));
  const kindText = { stock: "Turns back into cash as it sells", deposit: "Refundable, locked for the lease", setup: "Spent once; profit must repay it", running: "First 3 months of staff and billing", reserve: "Pays bills until break-even" };
  $("#view").innerHTML = `
    <div class="stats">
      ${stat(lakh(planned), "planned")}
      ${stat(inr(actual), "spent")}
      ${stat(lakh(planned - actual), "left to spend")}
      ${stat(pct(reserve / (planned || 1)), "kept in reserve", reserve / planned < 0.15 ? "alert" : "")}
    </div>
    <div class="card"><h3>Checks</h3>${checks([
      [reserve / planned >= 0.15, `Reserve is ${pct(reserve / planned)} of the budget (rule: at least 15%)`],
      [invSum === stock, `Inventory plan ${inr(invSum)} matches the opening-stock line ${inr(stock)}`],
      [shares === 100, `Inventory shares add up to ${shares}%`],
      [!sc.length || scTot.base === planned, `Base scenario ${inr(scTot.base || 0)} matches budget.csv ${inr(planned)}`],
      [actual <= planned, `Spending ${actual <= planned ? "within" : "over"} plan`],
    ])}</div>
    <div class="grid2">
      <div class="card"><h3>Planned vs spent by category</h3><div class="chartbox"><canvas id="c1" role="img" aria-label="Planned and spent by budget category"></canvas></div></div>
      <div class="card"><h3>Where the money goes</h3><table>${Object.entries(byKind).map(([k, v]) =>
        `<tr><td><b>${esc(k)}</b><br><span class="muted small">${kindText[k] || ""}</span></td><td class="num">${lakh(v)}</td><td class="nowrap">${meter(v, planned)} ${pct(v / planned, 0)}</td></tr>`).join("")}</table></div>
    </div>
    <div class="grid2">
      <div class="card"><h3>Opening stock mix</h3><table>${inv.map((r) =>
        `<tr><td>${esc(r.category)}</td><td class="num">${lakh(num(r.budget))}</td><td class="nowrap">${meter(num(r.share_pct), 100)} ${esc(r.share_pct)}%</td></tr>`).join("")}</table>
        <p class="muted small">Buy about 60% at launch (${lakh(stock * 0.6)}), the rest after 4-6 weeks of sales.</p></div>
      <div class="card"><h3>Scenarios</h3>${sc.length ? `<div class="tablewrap"><table><tr><th>Item</th>${scCols.map((c) => `<th class="num">${esc(c)}</th>`).join("")}</tr>
        ${sc.map((r) => `<tr><td>${esc(r.item)}</td>${scCols.map((c) => `<td class="num">${lakh(num(r[c]))}</td>`).join("")}</tr>`).join("")}
        <tr class="total"><td>Total</td>${scCols.map((c) => `<td class="num">${lakh(scTot[c])}</td>`).join("")}</tr>
        <tr><td>Reserve share</td>${scCols.map((c) => `<td class="num">${pct(num(sc.find((r) => /buffer|reserve/i.test(r.item))?.[c]) / scTot[c])}</td>`).join("")}</tr>
        </table></div>` : "<p class='muted'>Add data/budget_scenarios.csv</p>"}</div>
    </div>
    ${taskList("Budget")}`;
  const cats = Object.keys(byCat);
  chart($("#c1"), {
    type: "bar",
    data: { labels: cats, datasets: [
      { label: "Planned", data: cats.map((c) => byCat[c].p), backgroundColor: css("--s1"), ...bar() },
      { label: "Spent", data: cats.map((c) => byCat[c].a), backgroundColor: css("--s2"), ...bar() },
    ] },
    options: { indexAxis: "y", maintainAspectRatio: false, scales: { x: { ticks: money, grid: { color: css("--line") } }, y: { grid: { display: false } } }, plugins: { tooltip: moneyTip } },
  });
}

function profitView() {
  const saved = store.get("profitInputs", {});
  const base = profitModel();
  const setup = sum(T("budget.csv").filter((r) => r.kind === "setup"), "planned");
  const inputs = {
    fixed: saved.fixed ?? Math.round(base.fixed),
    markup: saved.markup ?? Math.round(base.markup),
    discount: saved.discount ?? Math.round(base.discount * 10) / 10,
    bill: saved.bill ?? 2000,
    days: saved.days ?? 26,
    start: saved.start ?? 300000,
    growth: saved.growth ?? 4,
  };
  const field = (k, text, step = 1) => `<label>${text}<input type="number" data-k="${k}" value="${inputs[k]}" step="${step}" min="0"></label>`;
  const best = bestQuotes();
  const pricing = T("pricing.csv").map((p) => {
    const cost = num(p.landed_cost);
    const shelf = Math.ceil((cost * (1 + num(p.markup_pct) / 100)) / 50) * 50;
    const sell = shelf * (1 - num(p.discount_pct) / 100);
    return { ...p, cost, shelf, sell, gm: sell ? (sell - cost) / sell : 0, q: best[p.product] };
  });
  const quoted = pricing.filter((p) => p.q).length;
  $("#view").innerHTML = `
    <div class="card"><h3>Assumptions <small>edit to test; saved in this browser</small></h3>
      <div class="inputs">
        ${field("fixed", "Fixed costs / month (₹)", 500)}${field("markup", "Average markup %")}${field("discount", "Average discount %", 0.5)}
        ${field("bill", "Average bill (₹)", 100)}${field("days", "Trading days / month")}
        ${field("start", "Month-1 sales (₹)", 5000)}${field("growth", "Monthly growth %", 0.5)}
      </div>
      <p class="muted small">Defaults come from operating_costs.csv and pricing.csv. <button id="reset" class="link">Reset to CSV values</button></p>
    </div>
    <div class="stats" id="pstats"></div>
    <div class="card"><h3>First 12 months (projection)</h3><div class="chartbox tall"><canvas id="c1" role="img" aria-label="Projected monthly sales against break-even"></canvas></div>
      <details><summary>Table</summary><div class="tablewrap" id="ptable"></div></details></div>
    <div class="card"><h3>Price sheet <small>${quoted}/${pricing.length} products have a real quote</small></h3>
      <div class="tablewrap"><table><tr><th>Product</th><th class="num">Landed cost</th><th class="num">Best quote</th><th class="num">Markup</th><th class="num">Shelf price</th><th class="num">After discount</th><th class="num">Margin</th></tr>
      ${pricing.map((p) => `<tr><td>${esc(p.product)}<br><span class="muted small">${esc(p.basis)}</span></td><td class="num">${inr(p.cost)}</td>
        <td class="num">${p.q ? `${inr(p.q.min)} <span class="muted small">(${p.q.n})</span>` : '<span class="muted">none</span>'}</td>
        <td class="num">${esc(p.markup_pct)}%</td><td class="num"><b>${inr(p.shelf)}</b></td><td class="num">${inr(p.sell)}</td><td class="num">${pct(p.gm)}</td></tr>`).join("")}
      </table></div><p class="muted small">Shelf price rounded up to the nearest ₹50. Margin = (price after discount − landed cost) / price after discount.</p></div>
    ${taskList("Profit")}`;

  const actualByMonth = {};
  T("sales_log.csv").forEach((r) => { if (r.month) actualByMonth[r.month.slice(0, 7)] = (actualByMonth[r.month.slice(0, 7)] || 0) + num(r.sales); });
  const months = Array.from({ length: 12 }, (_, i) => new Date(2027, 2 + i, 1));
  const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  const mlabel = (d) => d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
  let c1;
  const render = () => {
    const m = profitModel({ fixed: inputs.fixed, markup: inputs.markup, discount: inputs.discount });
    let cum = 0, firstProfit = null, payback = null;
    const rows = months.map((d, i) => {
      const sales = inputs.start * Math.pow(1 + inputs.growth / 100, i);
      const net = sales * m.gm - m.fixed;
      cum += net;
      if (firstProfit === null && net >= 0) firstProfit = mlabel(d);
      if (payback === null && cum >= setup) payback = mlabel(d);
      return { d, sales, gp: sales * m.gm, net, cum, actual: actualByMonth[key(d)] };
    });
    $("#pstats").innerHTML = [
      stat(pct(m.gm), "gross margin after discount"),
      stat(lakh(m.breakeven), "break-even sales / month"),
      stat(inr(m.breakeven / inputs.days), "per trading day"),
      stat((m.breakeven / inputs.days / (inputs.bill || 1)).toFixed(1), "bills a day at that average"),
      stat(firstProfit || "not in year 1", "first month in profit", firstProfit ? "" : "alert"),
      stat(payback || "not in year 1", `setup costs (${lakh(setup)}) repaid`, payback ? "" : "alert"),
    ].join("");
    $("#ptable").innerHTML = `<table><tr><th>Month</th><th class="num">Sales</th><th class="num">Gross profit</th><th class="num">Fixed costs</th><th class="num">Net</th><th class="num">Cumulative</th><th class="num">Actual sales</th></tr>
      ${rows.map((r) => `<tr><td>${mlabel(r.d)}</td><td class="num">${inr(r.sales)}</td><td class="num">${inr(r.gp)}</td><td class="num">${inr(m.fixed)}</td>
      <td class="num ${r.net < 0 ? "neg" : ""}">${inr(r.net)}</td><td class="num ${r.cum < 0 ? "neg" : ""}">${inr(r.cum)}</td><td class="num">${r.actual ? inr(r.actual) : ""}</td></tr>`).join("")}</table>`;
    const ds = [
      { type: "bar", label: "Projected sales", data: rows.map((r) => r.sales), backgroundColor: css("--s1"), order: 2, ...bar() },
      { type: "line", label: "Break-even", data: rows.map(() => m.breakeven), borderColor: css("--fg"), borderDash: [6, 4], borderWidth: 2, pointRadius: 0, order: 0 },
    ];
    if (rows.some((r) => r.actual)) ds.splice(1, 0, { type: "bar", label: "Actual sales", data: rows.map((r) => r.actual ?? null), backgroundColor: css("--s3"), order: 1, ...bar() });
    c1?.destroy();
    charts = charts.filter((c) => c !== c1);
    c1 = chart($("#c1"), {
      type: "bar",
      data: { labels: rows.map((r) => mlabel(r.d)), datasets: ds },
      options: { maintainAspectRatio: false, interaction: { mode: "index", intersect: false }, scales: { y: { beginAtZero: true, ticks: money, grid: { color: css("--line") } }, x: { grid: { display: false } } }, plugins: { tooltip: moneyTip } },
    });
  };
  $(".inputs").addEventListener("input", (e) => {
    const k = e.target.dataset.k;
    if (!k) return;
    inputs[k] = num(e.target.value);
    store.set("profitInputs", inputs);
    render();
  });
  $("#reset").onclick = () => { store.set("profitInputs", {}); profitView(); };
  render();
}

function qualityView() {
  const q = T("quality_log.csv");
  const checked = sum(q, "pieces_checked"), rejected = sum(q, "pieces_rejected");
  const shrink = q.filter((r) => has(r.shrinkage_pct));
  const fails = q.filter((r) => /fail/i.test(r.bleed_test) || /fail/i.test(r.rub_test));
  const bySup = {};
  q.forEach((r) => {
    bySup[r.supplier || "unknown"] ??= { c: 0, r: 0 };
    bySup[r.supplier || "unknown"].c += num(r.pieces_checked);
    bySup[r.supplier || "unknown"].r += num(r.pieces_rejected);
  });
  const rate = rejected / (checked || 1);
  $("#view").innerHTML = `
    <div class="stats">
      ${stat(q.length, "inspections logged")}
      ${stat(checked, "pieces checked")}
      ${stat(checked ? pct(rate) : "–", "reject rate (target under 3%)", rate > 0.05 ? "alert" : "")}
      ${stat(fails.length, "colour test failures", fails.length ? "alert" : "")}
      ${stat(shrink.length ? (sum(shrink, "shrinkage_pct") / shrink.length).toFixed(1) + "%" : "–", "average shrinkage")}
    </div>
    ${q.length ? `<div class="card"><h3>Reject rate by supplier</h3><div class="chartbox"><canvas id="c1" role="img" aria-label="Reject rate by supplier"></canvas></div></div>`
      : `<div class="card empty"><h3>No inspections logged yet</h3><p>Run the receiving checklist in ${link("Quality", "plan/quality-standards.md", "Quality standards")} on every sample and order, then add a row to ${link("Quality", "data/quality_log.csv", "quality_log.csv")}: supplier, pieces checked and rejected, defects, bleed and rub result (pass/fail), shrinkage %.</p></div>`}
    <div class="grid2">
      <div class="card"><h3>Grading at a glance</h3><table>
        <tr><td><span class="chip ok">A</span></td><td>No visible defect. Full price.</td></tr>
        <tr><td><span class="chip warn">B</span></td><td>Minor defect not visible when worn. Lower agreed price, or return.</td></tr>
        <tr><td><span class="chip bad">Reject</span></td><td>Hole, float or broken end in body or pallu, colour bleed, wrong length, stains.</td></tr>
      </table></div>
      <div class="card"><h3>Three tests for every sample</h3><ol>
        <li><b>Rub:</b> damp white cloth, 10 rubs; colour on the cloth = fail.</li>
        <li><b>Bleed:</b> 30 min lukewarm soak beside white cloth; stain on it = fail.</li>
        <li><b>Shrinkage:</b> 50 cm square, wash, dry, measure. (50 − new) ÷ 50 × 100.</li>
      </ol></div>
    </div>
    ${fails.length ? `<div class="card"><h3>Failed colour tests</h3>${dataTable(fails, { filter: false })}</div>` : ""}
    ${taskList("Quality")}`;
  if (q.length) {
    const s = Object.keys(bySup);
    chart($("#c1"), {
      type: "bar",
      data: { labels: s, datasets: [{ label: "Reject rate", data: s.map((k) => (bySup[k].r / (bySup[k].c || 1)) * 100), backgroundColor: css("--s1"), ...bar() }] },
      options: { maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => `${c.parsed.y.toFixed(1)}% of ${bySup[c.label].c} pieces` } } },
        scales: { y: { beginAtZero: true, ticks: { callback: (v) => v + "%" }, grid: { color: css("--line") } }, x: { grid: { display: false } } } },
    });
  }
}

function marketingView() {
  const cal = [...T("marketing_calendar.csv")].sort((a, b) => a.date.localeCompare(b.date));
  const budget = T("budget.csv");
  const mBudget = sum(budget.filter((r) => r.category === "Marketing"), "planned");
  const ongoing = num(T("operating_costs.csv").find((r) => /marketing/i.test(r.item))?.monthly) * 12;
  const launch = sum(cal.filter((r) => r.phase === "launch"), "budget");
  const year1 = sum(cal.filter((r) => r.phase !== "launch"), "budget");
  const next = cal.find((r) => !isDone(r) && new Date(r.date) >= today());
  const late = cal.filter((r) => !isDone(r) && new Date(r.date) < today());
  const byMonth = {};
  cal.forEach((r) => { (byMonth[r.date.slice(0, 7)] ??= []).push(r); });
  $("#view").innerHTML = `
    <div class="stats">
      ${stat(`${cal.filter(isDone).length}/${cal.length}`, "actions done")}
      ${stat(`${inr(launch)}`, `launch plan of ${inr(mBudget)} budget`, launch > mBudget ? "alert" : "")}
      ${stat(`${inr(year1)}`, `year-1 campaigns of ${inr(ongoing)} ongoing`, year1 > ongoing ? "alert" : "")}
      ${stat(late.length, "actions past their date", late.length ? "alert" : "")}
    </div>
    ${next ? `<div class="card highlight"><b>Next:</b> ${esc(next.event)} – ${esc(next.action)} <span class="muted">(${fmtDate(next.date)}, ${esc(next.channel)})</span></div>` : ""}
    <div class="card"><h3>Spend by month</h3><div class="chartbox"><canvas id="c1" role="img" aria-label="Marketing spend by month"></canvas></div></div>
    <div class="card"><h3>Calendar</h3><div class="timeline">${Object.entries(byMonth).map(([m, rows]) => `
      <div class="month"><h4>${new Date(m + "-01").toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h4>
      ${rows.map((r) => `<div class="event ${isDone(r) ? "done" : ""} ${!isDone(r) && new Date(r.date) < today() ? "late" : ""}">
        <span class="nowrap muted">${new Date(r.date).getDate()}</span>
        <div><b>${esc(r.event)}</b> ${chip(r.status)}<br>${esc(r.action)}<br><span class="muted small">${esc(r.channel)} · ${inr(num(r.budget))}</span></div></div>`).join("")}</div>`).join("")}
    </div></div>
    ${taskList("Marketing")}`;
  const ms = Object.keys(byMonth);
  chart($("#c1"), {
    type: "bar",
    data: { labels: ms.map((m) => new Date(m + "-01").toLocaleDateString("en-IN", { month: "short", year: "2-digit" })),
      datasets: [{ label: "Planned spend", data: ms.map((m) => sum(byMonth[m], "budget")), backgroundColor: css("--s1"), ...bar() }] },
    options: { maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: moneyTip }, scales: { y: { beginAtZero: true, ticks: money, grid: { color: css("--line") } }, x: { grid: { display: false } } } },
  });
}

function competitionView() {
  const comp = T("competitors.csv");
  const visited = comp.filter((c) => (c.status || "").toLowerCase() === "visited" || c.visited);
  const priced = comp.filter((c) => has(c.cotton_saree_low) || has(c.silk_saree_low));
  const ours = T("pricing.csv").map((p) => ({ name: p.product, shelf: Math.ceil((num(p.landed_cost) * (1 + num(p.markup_pct) / 100)) / 50) * 50 }));
  const band = (re) => { const v = ours.filter((p) => re.test(p.name)).map((p) => p.shelf); return v.length ? [Math.min(...v), Math.max(...v)] : null; };
  const ourCotton = band(/^cotton saree/i), ourSilk = band(/silk|pattu/i);
  const types = [...new Set(comp.map((c) => c.type).filter(Boolean))];
  $("#view").innerHTML = `
    <div class="stats">
      ${stat(`${visited.length}/${comp.length}`, "competitors visited")}
      ${stat(priced.length, "with prices recorded")}
      ${stat(types.length, "competitor types")}
      ${stat(ourCotton ? ourCotton.map(inr).join("–") : "–", "our planned cotton saree band")}
    </div>
    <div class="card"><h3>Saree price bands vs our plan</h3>
      ${priced.length ? `<div class="chartbox tall"><canvas id="c1" role="img" aria-label="Saree price bands by competitor"></canvas></div>`
        : `<p class="muted">No competitor prices yet. On each visit fill <code>cotton_saree_low/high</code> and <code>silk_saree_low/high</code> in ${link("Competition", "data/competitors.csv", "competitors.csv")}; this chart then compares them with our planned band (${ourCotton ? ourCotton.map(inr).join("–") : "–"} cotton, ${ourSilk ? ourSilk.map(inr).join("–") : "–"} silk). Desk research found Mangalagiri cotton listed online around ₹5,350.</p>`}
    </div>
    <div class="card"><h3>Visit list</h3><div class="tablewrap"><table><tr><th>Name</th><th>Type</th><th>Location</th><th>Strengths</th><th>Weaknesses</th><th>Status</th></tr>
      ${comp.map((c) => `<tr><td>${esc(c.name)}</td><td>${esc(c.type)}</td><td>${esc(c.location)}</td><td>${esc(c.strengths)}</td><td>${esc(c.weaknesses)}</td><td>${chip(c.status)}</td></tr>`).join("")}
    </table></div></div>
    ${taskList("Competition")}`;
  if (priced.length) {
    const rows = [...priced.map((c) => ({ n: c.name, cot: has(c.cotton_saree_low) ? [num(c.cotton_saree_low), num(c.cotton_saree_high || c.cotton_saree_low)] : null, silk: has(c.silk_saree_low) ? [num(c.silk_saree_low), num(c.silk_saree_high || c.silk_saree_low)] : null })),
      { n: "Apoorva (planned)", cot: ourCotton, silk: ourSilk }];
    chart($("#c1"), {
      type: "bar",
      data: { labels: rows.map((r) => r.n), datasets: [
        { label: "Cotton sarees", data: rows.map((r) => r.cot), backgroundColor: css("--s1"), ...bar({ borderSkipped: false }) },
        { label: "Silk sarees", data: rows.map((r) => r.silk), backgroundColor: css("--s2"), ...bar({ borderSkipped: false }) },
      ] },
      options: { indexAxis: "y", maintainAspectRatio: false, plugins: { tooltip: moneyTip }, scales: { x: { ticks: money, grid: { color: css("--line") } }, y: { grid: { display: false } } } },
    });
  }
}

function knowledgeView() {
  const cards = T("flashcards.csv");
  const topics = ["All", ...new Set(cards.map((c) => c.topic))];
  let topic = store.get("flashTopic", "All");
  if (!topics.includes(topic)) topic = "All";
  let deck = [], i = 0, shown = false;
  const build = () => {
    const known = flashKnown();
    const pool = cards.filter((c) => topic === "All" || c.topic === topic);
    const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
    deck = [...shuffle(pool.filter((c) => !known[c.question])), ...shuffle(pool.filter((c) => known[c.question]))];
    i = 0; shown = false;
  };
  const draw = () => {
    const known = flashKnown();
    const pool = cards.filter((c) => topic === "All" || c.topic === topic);
    const k = pool.filter((c) => known[c.question]).length;
    const c = deck[i];
    $("#fc").innerHTML = `
      <div class="topics">${topics.map((t) => `<button class="pill ${t === topic ? "on" : ""}" data-topic="${esc(t)}">${esc(t)}</button>`).join("")}</div>
      <p class="muted">${k}/${pool.length} known ${meter(k, pool.length)} · card ${Math.min(i + 1, deck.length)} of ${deck.length}</p>
      ${c ? `<div class="flash" tabindex="0" data-act="flip"><span class="muted small">${esc(c.topic)}</span><p class="q">${esc(c.question)}</p>
        ${shown ? `<p class="a">${esc(c.answer)}</p>` : `<p class="muted">Tap or press space to show the answer</p>`}</div>
        <div class="row">${shown ? `<button data-act="no">Still learning</button><button class="primary" data-act="yes">Knew it</button>` : `<button class="primary" data-act="flip">Show answer</button>`}
        <button data-act="skip">Skip</button></div>` : "<p>No cards.</p>"}
      <p class="small"><button class="link" data-act="reset">Reset progress</button></p>`;
  };
  $("#view").innerHTML = `
    <div class="card"><h3>Flashcards <small>from the Knowledge notes; progress saved in this browser</small></h3><div id="fc"></div></div>
    <div class="card"><h3>Topics to study</h3><ol class="cols">${manifest.docs.filter((d) => d.startsWith("knowledge/")).map((d) => `<li>${link("Knowledge", d, docTitle(d))}</li>`).join("")}</ol>
      <p class="muted small">Add cards in ${link("Data", "data/flashcards.csv", "flashcards.csv")}. Roadmap: ${link("Knowledge", "plan/mastery-roadmap.md", "mastery roadmap")}.</p></div>
    ${taskList("Knowledge")}`;
  const act = (a) => {
    const c = deck[i];
    if (a === "flip") { shown = !shown; return draw(); }
    if (a === "reset") { store.set(flashKey, {}); build(); return draw(); }
    if (!c) return;
    if (a === "yes" || a === "no") { const known = flashKnown(); known[c.question] = a === "yes"; store.set(flashKey, known); }
    i = (i + 1) % deck.length; shown = false; draw();
  };
  $("#fc").onclick = (e) => {
    const t = e.target.closest("[data-topic],[data-act]");
    if (!t) return;
    if (t.dataset.topic) { topic = t.dataset.topic; store.set("flashTopic", topic); build(); return draw(); }
    act(t.dataset.act);
  };
  $("#fc").onkeydown = (e) => { if (e.key === " " && e.target.classList.contains("flash")) { e.preventDefault(); act("flip"); } };
  build(); draw();
}

async function docView(path) {
  const md = await (await fetch(path)).text();
  const te = path.startsWith("knowledge-te/");
  $("#view").innerHTML = `<article class="card doc" ${te ? 'lang="te"' : ""}>${marked.parse(md)}${sourceFooter(path)}</article>`;
}

function csvView(name) {
  $("#view").innerHTML = `<div class="card"><h3>${esc(label(name))}</h3>${dataTable(T(name))}${sourceFooter("data/" + name)}</div>`;
}

// ---------- navigation ----------
const docsIn = (folder) => manifest.docs.filter((d) => d.startsWith(folder + "/")).map((d) => [d, docTitle(d)]);
const docs = (...paths) => paths.filter((p) => manifest.docs.includes(p)).map((p) => [p, docTitle(p)]);
const csvs = (...names) => names.filter((n) => manifest.csv.includes(n)).map((n) => ["data/" + n, label(n) + " (data)"]);
let groups = [];

function buildGroups() {
  groups = [
    { name: "Overview", items: [["dash", "Overview"]], view: overview },
    { name: "Knowledge", items: [["dash", "Flashcards"], ...docsIn("knowledge"), ...docs("plan/mastery-roadmap.md")], view: knowledgeView },
    { name: "Budget", items: [["dash", "Dashboard"], ...docs("plan/budget-scenarios.md", "plan/product-mix.md"), ...csvs("budget.csv", "budget_scenarios.csv", "inventory_plan.csv")], view: budgetView },
    { name: "Quality", items: [["dash", "Dashboard"], ...docs("plan/quality-standards.md", "knowledge/13-quality-and-defects.md", "knowledge/03-handloom-vs-powerloom.md", "knowledge/09-dyes-and-colourfastness.md"), ...csvs("quality_log.csv")], view: qualityView },
    { name: "Profit", items: [["dash", "Calculator"], ...docs("plan/pricing-and-profit.md", "knowledge/10-pricing-and-margins.md"), ...csvs("pricing.csv", "operating_costs.csv", "quotes.csv", "sales_log.csv")], view: profitView },
    { name: "Marketing", items: [["dash", "Dashboard"], ...docs("plan/marketing-plan.md", "knowledge/12-customers-and-seasons.md"), ...csvs("marketing_calendar.csv")], view: marketingView },
    { name: "Competition", items: [["dash", "Dashboard"], ...docs("plan/competition.md", "plan/field-visit-checklist.md", "research/01-mangalagiri-market.md"), ...csvs("competitors.csv")], view: competitionView },
    { name: "Plan", items: docsIn("plan") },
    { name: "Research", items: docsIn("research") },
    { name: "తెలుగు", items: docsIn("knowledge-te") },
    { name: "Data", items: manifest.csv.map((f) => ["data/" + f, label(f)]) },
  ].filter((g) => g.items.length);
}

function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  const slash = h.indexOf("/");
  let g = groups.find((x) => x.name === (slash < 0 ? h : h.slice(0, slash)));
  let item = slash < 0 ? null : h.slice(slash + 1);
  if (!g) { g = groups[0]; item = null; }
  if (!g.items.some(([i]) => i === item)) item = g.items[0][0];
  return [g, item];
}

function show() {
  const [g, item] = route();
  charts.forEach((c) => c.destroy());
  charts = [];
  document.querySelectorAll("#tabs a").forEach((a) => a.classList.toggle("on", a.dataset.group === g.name));
  $("#subtabs").innerHTML = g.items.length > 1
    ? g.items.map(([i, t]) => `<a href="#${encodeURIComponent(g.name)}/${i}" class="${i === item ? "on" : ""}">${esc(t)}</a>`).join("") : "";
  document.title = `${g.name === "Overview" ? "" : g.name + " · "}Apoorva Handlooms`;
  window.scrollTo(0, 0);
  if (item === "dash") return g.view();
  if (item.startsWith("data/")) return csvView(item.slice(5));
  return docView(item);
}

(async () => {
  manifest = await (await fetch("manifest.json")).json();
  await Promise.all(manifest.csv.map(async (f) => (tables[f] = await loadCsv(f))));
  buildGroups();
  $("#tabs").innerHTML = groups.map((g) => `<a href="#${encodeURIComponent(g.name)}/${g.items[0][0]}" data-group="${esc(g.name)}">${esc(g.name)}</a>`).join("");
  $("#countdown").textContent = `Launch 1 Mar 2027 · ${Math.max(0, daysTo(LAUNCH))} days`;
  if (!location.hash) {
    const last = store.get("route", "");
    if (last) history.replaceState(null, "", last);
  }
  window.addEventListener("hashchange", () => { store.set("route", location.hash); show(); });
  matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", show);
  show();
})();
