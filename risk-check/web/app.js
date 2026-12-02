"use strict";

const byId = (id) => document.getElementById(id);
const status = byId("status");
const results = byId("results");
const runs = byId("run");
const report = byId("report");
let activeText = "";
let activeLabel = "";
let generation = 0;

async function show(read, label, selected = "") {
  const request = ++generation;
  status.textContent = "正在读取快照…";
  results.hidden = true;
  try {
    const text = await read();
    const headers = {"Content-Type": "text/plain; charset=utf-8"};
    if (selected) headers["X-Selected-Run"] = encodeURIComponent(selected);
    const response = await fetch("/inspect", {method: "POST", headers, body: text});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    if (request !== generation) return;
    activeText = text;
    activeLabel = label;
    try {
      sessionStorage.setItem("ai-testcraft.demo.snapshot", JSON.stringify({text, label, selected: data.selected}));
    } catch { /* The current snapshot still works without browser storage. */ }
    const choices = data.selected ? [] : [new Option("选择正式执行", "")];
    for (const id of data.runs) choices.push(new Option(id, id));
    runs.replaceChildren(...choices);
    runs.value = data.selected;
    runs.disabled = !data.runs.length;
    report.innerHTML = data.report;
    results.hidden = false;
    status.textContent = label;
  } catch (error) {
    if (request === generation) status.textContent = "读取失败。 " + error.message;
  }
}

byId("snapshot").addEventListener("change", (event) => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  void show(() => {
    if (file.size > 1024 * 1024) throw new Error("快照不能超过 1 MB。");
    return file.text();
  }, "已载入本地快照 · " + file.name);
});

byId("demo").addEventListener("click", () => {
  void show(async () => {
    const response = await fetch("/demo.json");
    if (!response.ok) throw new Error("模拟订单暂不可用。");
    return response.text();
  }, "已载入模拟订单");
});

runs.addEventListener("change", () => {
  void show(() => activeText, activeLabel, runs.value);
});

byId("export").addEventListener("click", () => {
  const documentStart = '<!doctype html><html lang="zh-CN"><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1"><title>订单核查报告</title>' +
    '<style>body{font:16px/1.55 system-ui;margin:32px auto;padding:0 16px;max-width:960px}' +
    'dt,dd{display:inline;margin:0 1em 0 0}table{border-collapse:collapse;width:100%;text-align:left}' +
    'td,th{border-bottom:1px solid #ddd;padding:8px;overflow-wrap:anywhere}' +
    '.compare-diff{background:#fff4dc}</style><body>';
  const content = new Blob([documentStart, report.innerHTML, "</body></html>"], {type: "text/html;charset=utf-8"});
  const url = URL.createObjectURL(content);
  const link = document.createElement("a");
  link.href = url;
  link.download = "订单核查报告.html";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
});

byId("clear").addEventListener("click", () => {
  generation++;
  activeText = activeLabel = "";
  results.hidden = true;
  report.replaceChildren();
  try { sessionStorage.removeItem("ai-testcraft.demo.snapshot"); } catch {}
  status.textContent = "已清空快照。";
});
try {
  const cached = JSON.parse(sessionStorage.getItem("ai-testcraft.demo.snapshot"));
  if (cached && typeof cached.text === "string") void show(() => cached.text, cached.label, cached.selected);
} catch { /* A disabled or empty session store is optional. */ }
