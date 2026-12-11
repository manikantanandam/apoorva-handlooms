const LAUNCH = new Date("2027-03-01");
const $ = (s) => document.querySelector(s);
let manifest, tables = {}, chart;

const label = (f) => f.replace(".csv", "").replace(/_/g, " ");
const esc = (s) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

async function loadCsv(name) {
  const text = await (await fetch(`data/${name}`)).text();
  return Papa.parse(text, { header: true, skipEmptyLines: true }).data;
}

function tableHtml(rows) {
  if (!rows.length) return "<p>No rows yet.</p>";
  const cols = Object.keys(rows[0]);
  const body = rows
    .map((r) => `<tr class="${r.status === "done" ? "done" : ""}">${cols.map((c) => `<td>${esc(r[c])}</td>`).join("")}</tr>`)
    .join("");
  return `<div class="tablewrap"><table><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr>${body}</table></div>`;
}

function overview() {
  const tasks = tables["tasks.csv"] || [];
  const budget = tables["budget.csv"] || [];
  const done = tasks.filter((t) => t.status === "done").length;
  const planned = budget.reduce((a, r) => a + (+r.planned || 0), 0);
  const actual = budget.reduce((a, r) => a + (+r.actual || 0), 0);
  const days = Math.ceil((LAUNCH - new Date()) / 864e5);
  const next = tasks.filter((t) => t.status !== "done").slice(0, 5);
  $("#view").innerHTML = `
    <div class="stats">
      <div class="card stat"><b>${days}</b>days to launch</div>
      <div class="card stat"><b>${done}/${tasks.length}</b>tasks done</div>
      <div class="card stat"><b>₹${planned.toLocaleString("en-IN")}</b>planned budget</div>
      <div class="card stat"><b>₹${actual.toLocaleString("en-IN")}</b>spent</div>
    </div>
    <div class="card"><h3>Next up</h3>${tableHtml(next)}</div>
    <div class="card"><canvas id="chart"></canvas></div>`;
  const byCat = {};
  budget.forEach((r) => {
    byCat[r.category] ??= { p: 0, a: 0 };
    byCat[r.category].p += +r.planned || 0;
    byCat[r.category].a += +r.actual || 0;
  });
  chart?.destroy();
  chart = new Chart($("#chart"), {
    type: "bar",
    data: {
      labels: Object.keys(byCat),
      datasets: [
        { label: "Planned", data: Object.values(byCat).map((v) => v.p), backgroundColor: "#9c4a1a" },
        { label: "Actual", data: Object.values(byCat).map((v) => v.a), backgroundColor: "#4a8c6a" },
      ],
    },
  });
}

async function docView(path) {
  const md = await (await fetch(path)).text();
  $("#view").innerHTML = `<div class="card">${marked.parse(md)}</div>`;
}

let groups = [];
const docTitle = (d) => d.split("/").pop().replace(".md", "").replace(/^\d+-/, "").replace(/-/g, " ");

function show(id) {
  const group = groups.find((g) => g.items.some(([i]) => i === id));
  document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.group === group.name));
  $("#subtabs").innerHTML =
    group.items.length > 1
      ? group.items.map(([i, t]) => `<button data-id="${i}" class="${i === id ? "on" : ""}">${esc(t)}</button>`).join("")
      : "";
  try { localStorage.setItem("tab", id); } catch {}
  if (id === "overview") return overview();
  if (id.endsWith(".csv")) return ($("#view").innerHTML = `<div class="card">${tableHtml(tables[id])}</div>`);
  docView(id);
}

(async () => {
  manifest = await (await fetch("manifest.json")).json();
  for (const f of manifest.csv) tables[f] = await loadCsv(f);
  const docsIn = (folder) => manifest.docs.filter((d) => d.startsWith(folder + "/")).map((d) => [d, docTitle(d)]);
  groups = [
    { name: "Overview", items: [["overview", "Overview"]] },
    { name: "Data", items: manifest.csv.map((f) => [f, label(f)]) },
    { name: "Plan", items: docsIn("plan") },
    { name: "Research", items: docsIn("research") },
    { name: "Knowledge", items: docsIn("knowledge") },
    { name: "తెలుగు", items: docsIn("knowledge-te") },
  ].filter((g) => g.items.length);
  $("#tabs").innerHTML = groups.map((g) => `<button data-group="${g.name}">${esc(g.name)}</button>`).join("");
  $("#tabs").onclick = (e) => {
    const g = groups.find((x) => x.name === e.target.dataset.group);
    if (g) show(g.items[0][0]);
  };
  $("#subtabs").onclick = (e) => e.target.dataset.id && show(e.target.dataset.id);
  const days = Math.ceil((LAUNCH - new Date()) / 864e5);
  $("#countdown").textContent = `Launch 1 Mar 2027 · ${days} days`;
  let start = "overview";
  try { start = localStorage.getItem("tab") || start; } catch {}
  show(groups.some((g) => g.items.some(([i]) => i === start)) ? start : "overview");
})();
