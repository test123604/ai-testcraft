"use strict";

const scenarios = [
  {
    "id": "product-preparation",
    "name": "商品经营准备",
    "track": "准备",
    "priority": "P0",
    "checks": [
      "选择一个有库存的示例商品。"
    ],
    "setup": "选择一个有库存的示例商品。",
    "done": "商品可售，页面展示本轮演示价格。",
    "steps": [
      [
        "manual",
        "准备样本",
        "选择一个有库存的示例商品。"
      ],
      [
        "check",
        "核对结果",
        "商品可售，页面展示本轮演示价格。"
      ]
    ],
    "next": [
      "first-rental"
    ],
    "startLabel": "商品经营准备"
  },
  {
    "id": "first-rental",
    "name": "首租下单",
    "track": "下单",
    "priority": "P0",
    "checks": [
      "选择可售商品并确认示例租期。"
    ],
    "setup": "选择可售商品并确认示例租期。",
    "done": "首期实收与本单应付一致，订单进入待分配。",
    "steps": [
      [
        "manual",
        "准备样本",
        "选择可售商品并确认示例租期。"
      ],
      [
        "check",
        "核对结果",
        "首期实收与本单应付一致，订单进入待分配。"
      ]
    ],
    "next": [
      "allocation"
    ],
    "startLabel": "首租下单"
  },
  {
    "id": "allocation",
    "name": "分单与接单",
    "track": "履约",
    "priority": "P0",
    "checks": [
      "准备一笔待分配的示例订单。"
    ],
    "setup": "准备一笔待分配的示例订单。",
    "done": "订单交由所选演示商户处理。",
    "steps": [
      [
        "manual",
        "准备样本",
        "准备一笔待分配的示例订单。"
      ],
      [
        "check",
        "核对结果",
        "订单交由所选演示商户处理。"
      ]
    ],
    "next": [
      "merchant-shipping"
    ],
    "start": "awaiting-allocation"
  },
  {
    "id": "merchant-shipping",
    "name": "商户发货与签收",
    "track": "履约",
    "priority": "P0",
    "checks": [
      "准备一笔可发货的示例订单。"
    ],
    "setup": "准备一笔可发货的示例订单。",
    "done": "签收记录与订单匹配，订单进入租用中。",
    "steps": [
      [
        "manual",
        "准备样本",
        "准备一笔可发货的示例订单。"
      ],
      [
        "check",
        "核对结果",
        "签收记录与订单匹配，订单进入租用中。"
      ]
    ],
    "next": [
      "return",
      "buyout"
    ],
    "start": "ready-to-ship"
  },
  {
    "id": "return",
    "name": "普通归还与完结",
    "track": "租后",
    "priority": "P0",
    "checks": [
      "选择可归还的租用中示例订单。"
    ],
    "setup": "选择可归还的租用中示例订单。",
    "done": "归还已登记，订单完成。",
    "steps": [
      [
        "manual",
        "准备样本",
        "选择可归还的租用中示例订单。"
      ],
      [
        "check",
        "核对结果",
        "归还已登记，订单完成。"
      ]
    ],
    "start": "renting"
  },
  {
    "id": "buyout",
    "name": "买断",
    "track": "租后",
    "priority": "P1",
    "checks": [
      "选择允许买断的示例订单。"
    ],
    "setup": "选择允许买断的示例订单。",
    "done": "买断金额与报价一致，订单完成。",
    "steps": [
      [
        "manual",
        "准备样本",
        "选择允许买断的示例订单。"
      ],
      [
        "check",
        "核对结果",
        "买断金额与报价一致，订单完成。"
      ]
    ],
    "start": "renting"
  },
  {
    "id": "renewal",
    "name": "续租",
    "track": "租后",
    "priority": "P1",
    "checks": [
      "选择可续租的示例订单。"
    ],
    "setup": "选择可续租的示例订单。",
    "done": "新租期与本轮选择一致。",
    "steps": [
      [
        "manual",
        "准备样本",
        "选择可续租的示例订单。"
      ],
      [
        "check",
        "核对结果",
        "新租期与本轮选择一致。"
      ]
    ],
    "start": "renting"
  },
  {
    "id": "cancellation",
    "name": "取消订单",
    "track": "下单",
    "priority": "P1",
    "checks": [
      "选择允许取消的未发货订单。"
    ],
    "setup": "选择允许取消的未发货订单。",
    "done": "订单显示已取消。",
    "steps": [
      [
        "manual",
        "准备样本",
        "选择允许取消的未发货订单。"
      ],
      [
        "check",
        "核对结果",
        "订单显示已取消。"
      ]
    ],
    "start": "unshipped-cancellable"
  },
  {
    "id": "supply-shipping",
    "name": "供应发货",
    "track": "履约",
    "priority": "P1",
    "checks": [
      "选择已确认由供应方履约的示例订单。"
    ],
    "setup": "选择已确认由供应方履约的示例订单。",
    "done": "发货记录与订单匹配。",
    "steps": [
      [
        "manual",
        "准备样本",
        "选择已确认由供应方履约的示例订单。"
      ],
      [
        "check",
        "核对结果",
        "发货记录与订单匹配。"
      ]
    ],
    "start": "ready-to-ship"
  },
  {
    "id": "early-termination",
    "name": "提前退租",
    "track": "租后",
    "priority": "P1",
    "checks": [
      "准备符合演示条件的在租订单。"
    ],
    "setup": "准备符合演示条件的在租订单。",
    "done": "结算金额与演示报价一致。",
    "steps": [
      [
        "manual",
        "准备样本",
        "准备符合演示条件的在租订单。"
      ],
      [
        "check",
        "核对结果",
        "结算金额与演示报价一致。"
      ]
    ],
    "start": "after-rental-eligible"
  },
  {
    "id": "return-24h",
    "name": "限时退货",
    "track": "租后",
    "priority": "P1",
    "checks": [
      "选择演示期内可退货的订单。"
    ],
    "setup": "选择演示期内可退货的订单。",
    "done": "退货申请与原订单关联。",
    "steps": [
      [
        "manual",
        "准备样本",
        "选择演示期内可退货的订单。"
      ],
      [
        "check",
        "核对结果",
        "退货申请与原订单关联。"
      ]
    ],
    "start": "after-rental-eligible"
  }
];

const stageTypes = {check: "自动校验", manual: "人工接力", wait: "异步等待"};
const byId = id => document.getElementById(id);
document.addEventListener("click", event => {
  const button = event.target.closest(".help-button");
  if (!button) return;
  const copy = byId(button.getAttribute("aria-controls"));
  copy.hidden = !copy.hidden;
  button.setAttribute("aria-expanded", String(!copy.hidden));
});
const escapeText = value => String(value ?? "").replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[character]));
const badge = priority => '<span class="badge ' + priority.toLowerCase() + '">' + priority + '</span>';
const scenarioList = byId("scenario-list");
let priority = "all";
let activeScenario = scenarios[0];

function renderScenarios() {
  const visible = scenarios.filter(scenario => priority === "all" || scenario.priority === priority);
  byId("scenario-count").textContent = priority === "all"
    ? visible.length + " 个场景"
    : visible.length + " 个场景 / 共 " + scenarios.length + " 个";
  scenarioList.innerHTML = visible.map(scene =>
    '<button class="scene-option" type="button" data-scene="' + scenarios.indexOf(scene) +
    '" aria-pressed="' + (scene === activeScenario) + '">' + badge(scene.priority) +
    '<span class="scene-name"><strong>' + escapeText(scene.name) + '</strong><small>' +
    escapeText(scene.track) + '</small></span><span class="chevron" aria-hidden="true">›</span></button>'
  ).join("");
}

function renderScenarioDetail() {
  const scene = activeScenario;
  const action = scene.start ? "用已有订单开始" : "准备回归计划";
  const actionHelp = scene.actionHelp ?? "从登记好的测试单中选一笔，核对前置条件后生成计划，从该阶段接着测。";
  byId("scenario-detail").innerHTML =
    '<div class="detail-title-row">' + badge(scene.priority) +
    '<span class="state-pill">待接口接入</span></div>' +
    '<h2>' + escapeText(scene.name) + '</h2>' +
    '<dl class="criteria"><div><dt>起点</dt><dd>' + escapeText(scene.setup) +
    '</dd></div><div><dt>验收终点</dt><dd>' + escapeText(scene.done) + '</dd></div></dl>' +
    '<div class="run-actions"><div class="help-title">' +
    '<button type="button" class="button-primary" id="prepare-plan">' + action + '</button>' +
    '<button type="button" class="help-button" aria-label="' + action +
    '说明" aria-expanded="false" aria-controls="scenario-action-help">?</button></div></div>' +
    '<p class="help-copy" id="scenario-action-help" hidden>' + escapeText(actionHelp) + '</p>' +
    '<details class="scene-steps"><summary>执行步骤</summary><ol class="steps">' + scene.steps.map(([type, title, detail], index) =>
      '<li class="step"><span aria-hidden="true" class="step-num">' + (index + 1) + '</span><div><strong>' +
      escapeText(title) + '</strong><p>' + escapeText(detail) + '</p></div><span class="badge step-tag ' +
      type + '">' + stageTypes[type] + '</span></li>'
    ).join("") + '</ol></details>';
  byId("prepare-plan").addEventListener("click", () => openPlan(scene));
}

byId("scenario-filters").addEventListener("click", event => {
  const button = event.target.closest("[data-priority]");
  if (!button) return;
  priority = button.dataset.priority;
  for (const filter of byId("scenario-filters").querySelectorAll("[data-priority]")) {
    filter.setAttribute("aria-pressed", String(filter === button));
  }
  if (priority !== "all" && activeScenario.priority !== priority) {
    activeScenario = scenarios.find(scenario => scenario.priority === priority);
  }
  renderScenarios();
  renderScenarioDetail();
});

scenarioList.addEventListener("click", event => {
  const button = event.target.closest("[data-scene]");
  if (!button) return;
  activeScenario = scenarios[Number(button.dataset.scene)];
  for (const option of scenarioList.querySelectorAll("[data-scene]")) {
    option.setAttribute("aria-pressed", String(option === button));
  }
  renderScenarioDetail();
  if (matchMedia("(max-width: 780px)").matches) byId("scenario-detail").scrollIntoView({block: "start"});
});

const mapSearch = byId("map-search");
const mapDetails = byId("map-details");
const mapNav = byId("map-nav");
let mapData = null;
let mapLoading = false;
let activeModule = "";

function renderMap() {
  if (!mapData) return;
  const query = mapSearch.value.trim().toLocaleLowerCase();
  const groups = new Map();
  const found = mapData.modules.flatMap(module => {
    const matches = [module.id, module.title, module.summary, module.group].join(" ").toLocaleLowerCase().includes(query);
    const nodes = matches ? module.nodes : module.nodes.filter(node =>
      [node.id, node.title, node.action, node.result].join(" ").toLocaleLowerCase().includes(query)
    );
    return nodes.length ? [{module, nodes}] : [];
  });
  if (!found.some(entry => entry.module.id === activeModule)) activeModule = found[0]?.module.id ?? "";
  for (const entry of found) {
    const group = entry.module.group;
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(entry.module);
  }
  mapNav.innerHTML = Array.from(groups, ([group, modules]) =>
    '<h3>' + escapeText(group) + '</h3>' + modules.map(module =>
      '<button type="button" data-module="' + escapeText(module.id) + '" aria-pressed="' +
      (module.id === activeModule) + '">' + escapeText(module.id) + '　' + escapeText(module.title) + '</button>'
    ).join("")
  ).join("");
  const nodeCount = found.reduce((total, item) => total + item.nodes.length, 0);
  byId("map-count").textContent = found.length + " 个业务 · " + nodeCount + " 个节点" +
    (query ? "符合搜索" : " · 资料更新 " + mapData.reviewedAt);
  const selected = found.find(entry => entry.module.id === activeModule);
  if (!selected) {
    mapDetails.innerHTML = '<p>没有找到匹配的业务或节点。</p>';
    return;
  }
  const {module, nodes} = selected;
  mapDetails.innerHTML =
    '<h3>' + escapeText(module.title) + '</h3><p>' + escapeText(module.summary) +
    '</p><p class="muted">参与方 ' + escapeText(module.role) + '</p>' +
    nodes.map(node => '<details class="map-node"><summary>' + escapeText(node.id) + '　' +
      escapeText(node.title) + '</summary><p><b>办理动作</b>　' + escapeText(node.action) +
      '</p><p><b>完成条件</b>　' + escapeText(node.result) + '</p></details>').join("");
}

async function loadMap() {
  if (mapData || mapLoading) return;
  mapLoading = true;
  byId("map-count").textContent = "正在加载节点…";
  try {
    const response = await fetch("/assets/ark-map.json");
    if (!response.ok) throw new Error("Business map unavailable");
    mapData = await response.json();
    renderMap();
  } catch {
    mapData = null;
    byId("map-count").textContent = "暂时未能读取业务地图。";
    mapDetails.innerHTML = '<button type="button" class="run-button" id="retry-map">重新加载</button>';
    byId("retry-map").addEventListener("click", loadMap);
  } finally {
    mapLoading = false;
  }
}

mapSearch.addEventListener("input", renderMap);
mapNav.addEventListener("click", event => {
  const button = event.target.closest("[data-module]");
  if (!button) return;
  activeModule = button.dataset.module;
  renderMap();
  mapNav.querySelector('[aria-pressed="true"]')?.focus();
});

const stages = {
  "awaiting-allocation": "待分单",
  "ready-to-ship": "可发货",
  "renting": "租用中",
  "unshipped-cancellable": "未发货且符合取消或超时条件",
  "after-rental-eligible": "已确认符合专项租后条件"
};
const scenesById = new Map(scenarios.map(scene => [scene.id, scene]));
// Keep the combined stage readable in plans created before the split.
scenesById.set("special-after-rental", {name: "买断、提前退租与 24 小时退货",
  checks: ["本次已选定买断、提前退租或 24 小时退货中的一种。", "已按所选业务核对状态、资格和办理窗口。"],
  done: "对应申请、报价或退款、审核和终态符合所选场景。"});
const storageKey = "ai-testcraft-demo-plans-v1";
const orderForm = byId("pool-form");
const planForm = byId("plan-form");
const planDialog = byId("plan-dialog");
const planOrder = byId("plan-order");
const planEndStage = byId("plan-end-stage");
const orderPattern = /^[A-Za-z0-9_-]{1,64}$/;
const presetsByScene = {
  "product-preparation": [
    [
      "product-preparation-result",
      "商品经营准备结果",
      "商品可售，页面展示本轮演示价格。"
    ]
  ],
  "first-rental": [
    [
      "first-rental-result",
      "首租下单结果",
      "首期实收与本单应付一致，订单进入待分配。"
    ]
  ],
  "allocation": [
    [
      "allocation-result",
      "分单与接单结果",
      "订单交由所选演示商户处理。"
    ]
  ],
  "merchant-shipping": [
    [
      "merchant-shipping-result",
      "商户发货与签收结果",
      "签收记录与订单匹配，订单进入租用中。"
    ]
  ],
  "return": [
    [
      "return-result",
      "普通归还与完结结果",
      "归还已登记，订单完成。"
    ]
  ],
  "buyout": [
    [
      "buyout-result",
      "买断结果",
      "买断金额与报价一致，订单完成。"
    ]
  ],
  "renewal": [
    [
      "renewal-result",
      "续租结果",
      "新租期与本轮选择一致。"
    ]
  ],
  "cancellation": [
    [
      "cancellation-result",
      "取消订单结果",
      "订单显示已取消。"
    ]
  ],
  "supply-shipping": [
    [
      "supply-shipping-result",
      "供应发货结果",
      "发货记录与订单匹配。"
    ]
  ],
  "early-termination": [
    [
      "early-termination-result",
      "提前退租结果",
      "结算金额与演示报价一致。"
    ]
  ],
  "return-24h": [
    [
      "return-24h-result",
      "限时退货结果",
      "退货申请与原订单关联。"
    ]
  ]
};
const resultLabels = {pending: "未执行", passed: "通过", failed: "失败", blocked: "阻塞"};
const uiChecks = {
  buyout: ["买断报价页", "页面上的设备、优惠和买断应付与本次购买报价一致。"],
  "product-preparation": ["商品详情页", "切换到目标 SKU 后，售价和可售状态与本轮方案一致。"],
  "first-rental": ["下单确认页", "选定 SKU 和租期后，页面展示的租金、期数和首期应付与本次报价一致。"],
  "allocation": ["商户订单详情页", "发货入口的可用状态与当前订单的发货资格一致。"],
  "merchant-shipping": ["发货详情页", "页面显示本单绑定的设备 SN、运单和发货状态。"],
  "return": ["归还详情页", "页面展示当前归还申请的收件信息、寄回运单和处理进度。"],
  "cancellation": ["取消订单详情页", "订单关闭后，页面展示对应的关闭状态和原因。"],
  "supply-shipping": ["供应链发货详情页", "页面展示本单的发货路线、物流单号和履约进度。"],
  "renewal": ["账单详情页", "页面显示的期次、应收、已付和待付与当前账期一致。"],
  "early-termination": ["提前退租申请页", "费用展示与本单退租报价一致。"],
  "return-24h": ["24 小时退货申请页", "退货入口与本单办理资格一致。"]
};
const uiEnabled = byId("plan-ui-enabled");
let editingOrder = null;
let planScene = null;
let draftSequence = [];
let historyPlanId = "";
let editingResult = null;
let reportSnapshot = null;

const orderOptions = Object.entries(stages).map(([id, name]) =>
  '<option value="' + id + '">' + escapeText(name) + '</option>').join("");
byId("pool-stage").innerHTML = '<option value="">请选择</option>' + orderOptions;

function readRecords() {
  const stored = localStorage.getItem(storageKey);
  if (stored === null) return {orders: [], plans: []};
  const records = JSON.parse(stored);
  if (!Array.isArray(records?.orders) || !Array.isArray(records?.plans)) throw new Error("Invalid records");
  return records;
}

function showFeedback(message, error = false) {
  const feedback = byId("pool-feedback");
  feedback.textContent = message;
  feedback.dataset.error = error;
  feedback.hidden = !message;
}

async function changeRecords(update, reportError = showFeedback) {
  function save() {
    const records = readRecords();
    const problem = update(records);
    if (problem) return problem;
    localStorage.setItem(storageKey, JSON.stringify(records));
    return "";
  }
  try {
    const problem = navigator.locks ? await navigator.locks.request(storageKey, save) : save();
    if (problem) {
      reportError(problem, true);
      return false;
    }
  } catch {
    reportError("当前浏览器无法读取或保存方舟记录，请检查站点存储设置。", true);
    return false;
  }
  renderRecords();
  return true;
}

function activePlanFor(records, orderId) {
  return records.plans.find(plan => plan.orderId === orderId && plan.status === "active");
}

function renderRecords() {
  try {
    const records = readRecords();
    byId("pool-count").textContent = records.orders.length + " 笔";
    byId("pool-list").innerHTML = records.orders.map(order => {
      const busy = activePlanFor(records, order.id);
      const status = order.used ? "已使用" : busy ? "计划占用中" : "可接续";
      return '<article class="pool-item"><div class="panel-heading"><h3>' + escapeText(order.id) +
        '</h3><span class="state-pill' + (status === "可接续" ? ' pool-open' : '') + '">' + status +
        '</span></div><p>' + escapeText(stages[order.stage]) + '</p>' +
        (order.note ? '<p class="muted">' + escapeText(order.note) + '</p>' : '') +
        '<div class="run-actions">' + (busy
          ? '<a href="#plans" class="button-outline">查看计划</a>'
          : '<button type="button" class="button-outline" data-edit-order="' + escapeText(order.id) + '">' +
            (order.used ? '按当前阶段重新登记' : '更新阶段或备注') + '</button>') + '</div></article>';
    }).join("") || '<p class="muted">还没有测试单。登记前请先在方舟测试环境核实订单阶段。</p>';

    byId("plan-list").innerHTML = records.plans.map(plan => {
      const active = plan.status === "active";
      const counts = resultCounts(plan);
      const recorded = counts.passed + counts.failed + counts.blocked;
      const started = Boolean(plan.startedAt || recorded);
      const finished = recorded > 0 && counts.pending === 0;
      const activeStatus = finished ? resultConclusion(plan) : started ? "执行中" : "待执行";
      const statusStyle = finished
        ? (counts.failed ? "result-failed" : counts.blocked ? "result-blocked" : "result-passed")
        : started ? "pool-open" : "result-pending";
      const startable = active && !started;
      const actionLabel = !active || finished ? "查看结果" : started ? "继续执行" : "执行计划";
      const status = active ? activeStatus : {released: "已取消", used: "测试单已使用", archived: "已归档"}[plan.status];
      const order = plan.orderId
        ? plan.orderId + " · " + stages[plan.start]
        : "从" + (scenesById.get(plan.scenes[0])?.startLabel ?? "首租下单") + "开始";
      return '<article class="pool-item"><div class="panel-heading"><h3>' + escapeText(plan.title || order) + '</h3>' +
        '<span class="state-pill ' + (active ? statusStyle : '') + '">' + escapeText(status) + '</span></div>' +
        (plan.title ? '<p class="muted">' + escapeText(order) + '</p>' : '') +
        '<p>' + escapeText(sequenceText(plan.scenes)) + '</p>' +
        '<p class="muted">' + coverageSummary(plan) + '</p>' + (active ? planChecklist(plan.scenes) : '') +
        '<div class="run-actions"><button type="button" class="button-primary" ' +
        (startable ? 'data-plan-start="' : 'data-history-open="') + escapeText(plan.id) + '">' + actionLabel + '</button>' +
        '<details class="plan-more"><summary>更多操作</summary><div class="plan-secondary-actions">' +
        '<button type="button" class="button-outline" aria-haspopup="dialog" data-plan-export="' +
        escapeText(plan.id) + '">导出计划</button>' + (active ? (plan.orderId
          ? '<button type="button" class="button-outline" data-plan-action="used" data-plan="' + escapeText(plan.id) + '">标记测试单已使用</button>'
          : '') +
          '<button type="button" class="button-outline" data-plan-action="released" data-plan="' + escapeText(plan.id) + '">' +
          (plan.orderId ? '取消计划并释放测试单' : '取消计划') + '</button>' : '') +
        '<button type="button" class="button-outline delete-action" aria-haspopup="dialog" data-delete-plan="' +
        escapeText(plan.id) + '">删除计划</button></div></details></div></article>';
    }).join("") || '<p class="muted">暂无回归计划。</p>';
    renderHistory(records.plans);
  } catch {
    showFeedback("当前浏览器无法读取方舟记录，请检查站点存储设置。", true);
  }
}

function resetOrderForm() {
  editingOrder = null;
  orderForm.reset();
  byId("pool-order").readOnly = false;
  byId("pool-form-title").textContent = "登记测试单";
  byId("pool-save").textContent = "登记入池";
  byId("pool-cancel").hidden = true;
}

byId("pool-cancel").addEventListener("click", resetOrderForm);
byId("pool-list").addEventListener("click", event => {
  const button = event.target.closest("[data-edit-order]");
  if (!button) return;
  try {
    const order = readRecords().orders.find(item => item.id === button.dataset.editOrder);
    if (!order) return;
    editingOrder = order;
    byId("pool-order").value = order.id;
    byId("pool-order").readOnly = true;
    byId("pool-stage").value = order.used ? "" : order.stage;
    byId("pool-note").value = order.note;
    byId("pool-form-title").textContent = order.used ? "按当前阶段重新登记" : "更新测试单";
    byId("pool-save").textContent = "保存阶段";
    byId("pool-cancel").hidden = false;
    byId("pool-stage").focus();
  } catch {
    showFeedback("当前浏览器无法读取方舟记录。", true);
  }
});

orderForm.addEventListener("submit", async event => {
  event.preventDefault();
  const id = byId("pool-order").value.trim();
  const stage = byId("pool-stage").value;
  const note = byId("pool-note").value.trim();
  const original = editingOrder;
  if (!orderPattern.test(id) || !Object.hasOwn(stages, stage)) {
    showFeedback("请输入有效的测试订单号，并选择已核实的阶段。", true);
    return;
  }
  const saved = await changeRecords(records => {
    const existing = records.orders.find(item => item.id === id);
    if (activePlanFor(records, id)) return "这笔测试单正被计划占用，请先处理该计划。";
    if (existing && !original) return "这笔测试单已登记，可在列表更新阶段或备注。";
    if (original && (!existing || original.updatedAt !== existing.updatedAt)) return "这笔测试单已更新，请从列表重新打开。";
    const order = {id, stage, note, used: false, updatedAt: crypto.randomUUID()};
    records.orders = [order, ...records.orders.filter(item => item.id !== id)];
  });
  if (saved) {
    resetOrderForm();
    showFeedback("测试单已登记为「" + stages[stage] + "」。");
  }
});

function planRoutes(scene, path = []) {
  const route = [...path, scene.id];
  const routes = new Map([[scene.id, route]]);
  for (const id of scene.next ?? []) {
    for (const [end, branch] of planRoutes(scenesById.get(id), route)) routes.set(end, branch);
  }
  return routes;
}

function planSequence(scene, endId) {
  const routes = planRoutes(scene);
  return endId ? routes.get(endId) : [...routes.keys()];
}

function sequenceText(sequence) {
  return sequence.map(id => scenesById.get(id)?.name ?? id).join(" → ");
}

function planChecklist(sequence) {
  const items = sequence.map(id => scenesById.get(id)).filter(Boolean);
  return '<details class="map-node"><summary>各阶段的前置条件与验收点</summary><ol>' +
    items.map(scene => '<li><strong>' + escapeText(scene.name) + '</strong><p><b>前置条件</b>　' +
      escapeText(scene.checks.join(" ")) + '</p><p><b>验收点</b>　' + escapeText(scene.done) + '</p></li>'
    ).join("") + '</ol></details>';
}

function buildPresetGroups(scene) {
  byId("preset-observations").innerHTML = scenarios.map(({id: sceneId}) =>
    '<details class="observation-group" data-observation-group="' + sceneId + '"' +
    (sceneId === scene.id ? ' open' : '') + '><summary>' + escapeText(scenesById.get(sceneId).name) + '</summary>' +
    presetsByScene[sceneId].map(([id, title, expected]) =>
      '<label class="check-row"><input type="checkbox" name="preset-observation" value="' + id + '">' +
      '<span><strong>' + escapeText(title) + '</strong><small>' + escapeText(expected) + '</small></span></label>'
    ).join("") + '</details>'
  ).join("");
}

function updateCustomStage(select, sequence) {
  const selected = select.value;
  select.innerHTML = scenarios.map(({id: sceneId}) =>
    '<option value="' + sceneId + '"' + (sequence.includes(sceneId) ? '' : ' disabled') + '>' +
    escapeText(scenesById.get(sceneId).name) + '</option>'
  ).join("");
  select.value = selected || sequence[0];
}

byId("add-observation").addEventListener("click", () => {
  const field = document.createElement("fieldset");
  field.className = "custom-observation";
  field.innerHTML = '<legend>自定义观察点</legend>' +
    '<label class="form-field">所属阶段<select data-custom="scene"></select></label>' +
    '<label class="form-field">观察点名称<input data-custom="title" maxlength="100"></label>' +
    '<label class="form-field">预期结果<textarea data-custom="expected" rows="2" maxlength="300"></textarea></label>' +
    '<button type="button" class="button-outline">移除自定义观察点</button>';
  updateCustomStage(field.querySelector("select"), draftSequence);
  field.querySelector("button").addEventListener("click", () => {
    field.remove();
    byId("add-observation").focus();
  });
  byId("custom-observations").append(field);
  field.querySelector("input").focus();
});

function acceptanceObservations(sequence) {
  return sequence.flatMap(sceneId => {
    const scene = scenesById.get(sceneId);
    return scene ? [{
      id: "acceptance-" + sceneId, sceneName: scene.name, title: "阶段验收", expected: scene.done
    }] : [];
  });
}

function configuredObservations(sequence) {
  const selectedIds = new Set(Array.from(
    byId("preset-observations").querySelectorAll("input:checked"), input => input.value
  ));
  const custom = Array.from(byId("custom-observations").children, field => ({
    sceneId: field.querySelector("select").value,
    title: field.querySelector("input").value.trim(),
    expected: field.querySelector("textarea").value.trim()
  }));
  if (custom.some(point => !point.title || !point.expected || !sequence.includes(point.sceneId))) return null;
  const observations = sequence.flatMap(sceneId => {
    const sceneName = scenesById.get(sceneId).name;
    const presets = presetsByScene[sceneId].filter(([id]) => selectedIds.has(id))
      .map(([id, title, expected]) => ({id, sceneName, title, expected}));
    const extra = custom.filter(point => point.sceneId === sceneId).map(point => ({
      id: crypto.randomUUID(), sceneName, title: point.title, expected: point.expected
    }));
    return [...presets, ...extra];
  });
  return observations.length ? observations : acceptanceObservations(sequence);
}

function updateSequence() {
  const sequence = draftSequence;
  const picker = byId("plan-add-scene");
  picker.replaceChildren(new Option("选择要加入的场景", ""), ...scenarios
    .filter(scene => !sequence.includes(scene.id)).map(scene => new Option(scene.name, scene.id)));
  picker.disabled = picker.options.length === 1;
  byId("plan-step-list").innerHTML = sequence.map((id, index) => {
    const name = escapeText(scenesById.get(id).name);
    const action = (key, label, disabled) => '<button type="button" class="button-outline" data-step-action="' +
      key + '" aria-label="' + label + name + '"' + (disabled ? ' disabled' : '') + '>' + label + '</button>';
    return '<li data-step="' + id + '"><div class="plan-step-row"><span>' + name + '</span>' +
      action("up", "上移", index === 0) + action("down", "下移", index === sequence.length - 1) +
      action("remove", "移除", sequence.length === 1) + '</div></li>';
  }).join("");
  for (const input of byId("plan-ui-points").querySelectorAll("input")) {
    input.disabled = !sequence.includes(input.value);
    input.closest("label").hidden = input.disabled;
  }
  byId("plan-sequence").textContent = sequenceText(sequence);
  byId("plan-checks").querySelector("legend").textContent = sequence.length > 1
    ? "核对当前起点，后续到对应阶段再核对"
    : "逐项确认前置条件";
  for (const group of byId("preset-observations").children) {
    group.hidden = !sequence.includes(group.dataset.observationGroup);
  }
  for (const select of byId("custom-observations").querySelectorAll("select")) updateCustomStage(select, sequence);
}

function availableOrders(records, scene) {
  return records.orders.filter(order => (order.stage === scene.start ||
    (scene.id === "buyout" && order.stage === "after-rental-eligible")) &&
    !order.used && !activePlanFor(records, order.id));
}

function openPlan(scene) {
  let records;
  try {
    records = readRecords();
  } catch {
    showFeedback("当前浏览器无法读取方舟记录。", true);
    return;
  }
  planForm.reset();
  byId("plan-options").open = false;
  byId("plan-builder").open = false;
  byId("plan-ui-options").hidden = true;
  byId("plan-ui-points").innerHTML = scenarios.map(item => item.id).filter(id => uiChecks[id]).map(id =>
    '<label class="check-row"><input type="checkbox" value="' + id + '"> ' +
    escapeText(uiChecks[id][0]) + '</label>'
  ).join("");
  setPlanStart(scene, records);
  const reachableStages = planSequence(scene);
  planEndStage.value = reachableStages.includes("merchant-shipping") ? "merchant-shipping" : reachableStages.at(-1);
  draftSequence = planSequence(scene, planEndStage.value);
  buildPresetGroups(scene);
  byId("custom-observations").replaceChildren();
  updateSequence();
  planDialog.showModal();
  byId("plan-body").scrollTop = 0;
}

function setPlanStart(scene, records) {
  planScene = scene;
  const reachableStages = planSequence(scene);
  const routes = document.createElement("optgroup");
  routes.label = "预设路线";
  routes.append(...reachableStages.map(id => new Option(scenesById.get(id).name, id)));
  const others = document.createElement("optgroup");
  others.label = "其他场景（自行搭配中间步骤）";
  others.append(...scenarios.filter(item => !reachableStages.includes(item.id)).map(item => new Option(item.name, item.id)));
  const custom = new Option("自定义顺序", "custom");
  custom.disabled = true;
  planEndStage.replaceChildren(routes, others, custom);
  planEndStage.value = "custom";
  byId("plan-scene-name").textContent = "起点 · " + scene.name;
  byId("plan-order-section").hidden = !scene.start;
  const eligible = availableOrders(records, scene);
  planOrder.innerHTML = '<option value="">请选择</option>' + eligible.map(order =>
    '<option value="' + escapeText(order.id) + '">' + escapeText(order.id) +
    (order.note ? ' · ' + escapeText(order.note) : '') + '</option>').join("");
  if (eligible.length === 1) planOrder.value = eligible[0].id;
  planOrder.disabled = !eligible.length;
  byId("plan-order-help").textContent = !scene.start ? "" : eligible.length
    ? (eligible.length === 1 ? "已选中唯一可接续的测试单。" : "请选择一笔「" + stages[scene.start] + "」测试单。")
    : "目前没有可用的「" + stages[scene.start] + "」测试单。";
  byId("plan-to-pool").hidden = eligible.length > 0;
  byId("save-plan").disabled = Boolean(scene.start && !eligible.length);
  byId("plan-feedback").textContent = "";
  byId("plan-checklist").innerHTML = scene.checks.map(check =>
    '<label class="check-row"><input type="checkbox" name="precheck"> ' + escapeText(check) + '</label>').join("");
}

function applySequence(sequence) {
  if (draftSequence[0] !== sequence[0]) {
    try {
      setPlanStart(scenesById.get(sequence[0]), readRecords());
    } catch {
      byId("plan-feedback").textContent = "无法读取测试单，请重新打开计划。";
      return;
    }
  }
  draftSequence = sequence;
  updateSequence();
}

planEndStage.addEventListener("change", () => {
  const end = planEndStage.value;
  const route = planRoutes(planScene).get(end);
  if (!route) byId("plan-builder").open = true;
  applySequence(route ?? [planScene.id, end]);
});
byId("plan-add-scene").addEventListener("change", event => {
  const id = event.target.value;
  if (!id || draftSequence.includes(id)) return;
  planEndStage.value = "custom";
  applySequence([...draftSequence, id]);
});
byId("plan-step-list").addEventListener("click", event => {
  const button = event.target.closest("[data-step-action]");
  if (!button) return;
  const index = draftSequence.indexOf(button.closest("li").dataset.step);
  const next = [...draftSequence];
  const [id] = next.splice(index, 1);
  const action = button.dataset.stepAction;
  if (action !== "remove") next.splice(index + (action === "up" ? -1 : 1), 0, id);
  planEndStage.value = "custom";
  applySequence(next);
});
uiEnabled.addEventListener("change", () => { byId("plan-ui-options").hidden = !uiEnabled.checked; });
planForm.addEventListener("input", () => { byId("plan-feedback").textContent = ""; });
planOrder.addEventListener("change", () => {
  for (const check of planForm.querySelectorAll('[name="precheck"]')) check.checked = false;
  byId("plan-feedback").textContent = "";
});
byId("close-plan").addEventListener("click", () => planDialog.close());
byId("plan-to-pool").addEventListener("click", () => planDialog.close());

planForm.addEventListener("submit", async event => {
  event.preventDefault();
  const sequence = [...draftSequence];
  const scene = scenesById.get(sequence[0]);
  const orderId = scene.start ? planOrder.value : null;
  const reportError = message => { byId("plan-feedback").textContent = message; };
  if (scene.start && !orderId) {
    reportError("请先选择一笔测试单。");
    return;
  }
  if (planForm.querySelector('[name="precheck"]:not(:checked)')) {
    reportError("请核实并勾选所有前置条件。");
    return;
  }
  const observations = configuredObservations(sequence);
  if (!observations) {
    byId("plan-options").open = true;
    reportError("请补齐自定义观察点名称和预期结果，并选择本轮包含的阶段。");
    return;
  }
  const title = byId("plan-name").value.trim();
  if (uiEnabled.checked) {
    const selectedPages = byId("plan-ui-points").querySelectorAll("input:checked:enabled");
    if (!selectedPages.length) {
      reportError("请选择至少一个要核对的页面，或关闭 UI 自动化检查。");
      return;
    }
    for (const input of selectedPages) {
      const [pageName, expected] = uiChecks[input.value];
      observations.push({id: "ui-" + input.value, sceneName: scenesById.get(input.value).name,
        title: "UI 检查 · " + pageName, expected, method: "playwright"});
    }
  }
  const save = byId("save-plan");
  save.disabled = true;
  const saved = await changeRecords(records => {
    if (orderId && !availableOrders(records, scene).some(order => order.id === orderId)) {
      return "这笔测试单的阶段或使用状态已变更，请关闭窗口后重新选择。";
    }
    records.plans.unshift({
      id: crypto.randomUUID(), orderId, start: records.orders.find(order => order.id === orderId)?.stage ?? scene.start ?? null, scenes: sequence, status: "active",
      title, observations, createdAt: new Date().toISOString()
    });
  }, reportError);
  if (!saved) {
    save.disabled = false;
    return;
  }
  planDialog.close();
  location.hash = "plans";
  showFeedback("回归计划已保存。");
});

const planTransferDialog = byId("plan-transfer-dialog");
const deletePlanDialog = byId("delete-plan-dialog");
let pendingDeletion = null;

deletePlanDialog.addEventListener("close", () => { pendingDeletion = null; });
byId("confirm-delete-plan").addEventListener("click", async event => {
  const target = pendingDeletion;
  if (!target) return;
  const button = event.currentTarget;
  button.disabled = true;
  const deleted = await changeRecords(records => {
    const index = records.plans.findIndex(plan => plan.id === target.id);
    if (index < 0) return "计划已被删除。";
    if (JSON.stringify(records.plans[index]) !== JSON.stringify(target)) return "计划内容已更新，请核对后重新删除。";
    records.plans.splice(index, 1);
  });
  button.disabled = false;
  deletePlanDialog.close();
  if (deleted) {
    showFeedback("计划及其运行记录已删除。");
    (byId("plan-list").querySelector("button") ?? document.querySelector('#plans a[href="#scenarios"]')).focus();
  }
});

byId("open-plan-import").addEventListener("click", () => {
  byId("plan-transfer-form").reset();
  byId("plan-transfer-title").textContent = "导入计划";
  byId("plan-import-preview").hidden = false;
  byId("plan-export-preview").hidden = true;
  planTransferDialog.showModal();
});

byId("plan-list").addEventListener("click", async event => {
  const deleteButton = event.target.closest("[data-delete-plan]");
  if (deleteButton) {
    try {
      pendingDeletion = readRecords().plans.find(plan => plan.id === deleteButton.dataset.deletePlan);
      if (!pendingDeletion) return showFeedback("计划已被删除。", true);
      const plan = pendingDeletion;
      const orderHint = plan.orderId && plan.status === "active"
        ? "测试单 " + plan.orderId + " 将解除占用，再次使用前请核对实际阶段。" : "";
      byId("delete-plan-description").textContent = "删除「" + reportPlanTitle(plan) +
        "」及其运行结果和证据？删除后无法恢复。" + orderHint;
      deletePlanDialog.showModal();
    } catch {
      showFeedback("当前浏览器无法读取方舟记录。", true);
    }
    return;
  }
  const exportButton = event.target.closest("[data-plan-export]");
  if (exportButton) {
    try {
      const plan = readRecords().plans.find(item => item.id === exportButton.dataset.planExport);
      if (!plan) {
        showFeedback("找不到这份计划，请刷新后再试。", true);
        return;
      }
      byId("plan-transfer-title").textContent = "导出计划";
      byId("plan-export-name").textContent = reportPlanTitle(plan);
      byId("plan-export-scenes").textContent = sequenceText(plan.scenes);
      byId("plan-import-preview").hidden = true;
      byId("plan-export-preview").hidden = false;
      planTransferDialog.showModal();
    } catch {
      showFeedback("当前浏览器无法读取方舟记录。", true);
    }
    return;
  }
  const startButton = event.target.closest("[data-plan-start]");
  if (startButton) {
    const id = startButton.dataset.planStart;
    const saved = await changeRecords(records => {
      const plan = records.plans.find(item => item.id === id);
      if (plan?.status !== "active") return "计划状态已变更，请重新选择。";
      plan.startedAt ??= new Date().toISOString();
    });
    if (saved) {
      historyPlanId = id;
      location.hash = "history";
      showFeedback("计划已开始，请按观察点执行并记录实际结果。");
    }
    return;
  }
  const historyButton = event.target.closest("[data-history-open]");
  if (historyButton) {
    historyPlanId = historyButton.dataset.historyOpen;
    location.hash = "history";
    return;
  }
  const button = event.target.closest("[data-plan-action]");
  if (!button) return;
  const action = button.dataset.planAction;
  const saved = await changeRecords(records => {
    const plan = records.plans.find(item => item.id === button.dataset.plan);
    if (!plan || plan.status !== "active") return "计划状态已变更，请刷新后查看。";
    plan.status = action;
    if (action === "used") {
      const order = records.orders.find(item => item.id === plan.orderId);
      order.used = true;
      order.updatedAt = crypto.randomUUID();
    }
  });
  if (saved) {
    showFeedback({
      used: "测试单已标记为已使用，可到测试单池按核实后的阶段重新登记。",
      released: "计划已取消，已有结果保存在运行记录中。"
    }[action]);
  }
});

function planObservations(plan) {
  return plan.observations ?? acceptanceObservations(plan.scenes);
}

function resultCounts(plan) {
  const counts = {passed: 0, failed: 0, blocked: 0, pending: 0};
  for (const point of planObservations(plan)) {
    const status = plan.results?.[point.id]?.status;
    counts[Object.hasOwn(counts, status) ? status : "pending"] += 1;
  }
  return counts;
}

function coverageSummary(plan) {
  const {passed, failed, blocked, pending} = resultCounts(plan);
  return (passed + failed + blocked + pending) + " 项 · 通过 " + passed +
    " · 失败 " + failed + " · 阻塞 " + blocked + " · 未执行 " + pending;
}

function resultConclusion(plan) {
  const {passed, failed, blocked, pending} = resultCounts(plan);
  if (failed) return "有观察点失败";
  if (blocked) return "有观察点阻塞";
  if (!passed) return "未执行";
  if (pending) return "执行未完成";
  return "本轮观察点全部通过";
}

const formatArkTime = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai", dateStyle: "short", timeStyle: "medium"
});
const historyPlan = byId("history-plan");
const historyDetail = byId("history-detail");
const resultDialog = byId("result-dialog");
const reportDialog = byId("report-dialog");
byId("result-status").innerHTML = Object.entries(resultLabels).map(([id, name]) =>
  '<option value="' + id + '">' + name + '</option>').join("");

function reportPlanTitle(plan) {
  return plan.title || (scenesById.get(plan.scenes[0])?.name ?? "方舟回归");
}

function reportOrder(plan) {
  return plan.orderId || plan.resultOrder || "";
}

function renderHistory(plans) {
  const plan = plans.find(item => item.id === historyPlanId) ?? plans[0];
  byId("history-empty").hidden = Boolean(plan);
  byId("history-layout").hidden = !plan;
  if (!plan) {
    historyPlanId = "";
    historyPlan.replaceChildren();
    historyDetail.replaceChildren();
    return;
  }
  historyPlanId = plan.id;
  historyPlan.innerHTML = plans.map(item => {
    const when = item.createdAt ? formatArkTime.format(new Date(item.createdAt)) : item.id.slice(0, 8);
    return '<option value="' + escapeText(item.id) + '">' +
      escapeText(reportPlanTitle(item) + " · " + when) + '</option>';
  }).join("");
  historyPlan.value = plan.id;
  historyDetail.innerHTML = '<div class="history-summary"><div><h3>' + escapeText(reportPlanTitle(plan)) +
    '</h3><p>' + escapeText(sequenceText(plan.scenes)) + '</p><p class="muted">' + coverageSummary(plan) +
    '</p></div><button type="button" class="button-primary" id="prepare-report">生成测试报告</button></div>' +
    (plan.orderId ? '<p class="muted">测试订单号　' + escapeText(plan.orderId) + '</p>' :
      '<form id="history-order-form" class="history-order"><label class="form-field">测试订单号（可选）' +
      '<input name="order" maxlength="64" autocomplete="off" value="' + escapeText(plan.resultOrder) +
      '" placeholder="拿到订单号后填写"></label><button type="submit" class="button-outline">保存订单号</button></form>') +
    '<div class="pool-list">' + planObservations(plan).map(point => {
      const result = plan.results?.[point.id];
      const status = result?.status ?? "pending";
      return '<article class="pool-item observation-result"><div class="panel-heading"><h3>' + escapeText(point.title) +
        '</h3><span class="state-pill result-' + escapeText(status) + '">' + escapeText(resultLabels[status]) + '</span></div>' +
        '<p class="muted">' + escapeText(point.sceneName) + '</p><p><b>预期</b>　' + escapeText(point.expected) + '</p>' +
        (result?.actual ? '<p><b>实际</b>　' + escapeText(result.actual) + '</p>' : '') +
        (result?.evidence ? '<p><b>证据</b>　' + escapeText(result.evidence) + '</p>' : '') +
        '<div class="run-actions"><button type="button" class="button-outline" data-observation-result="' +
        escapeText(point.id) + '">' + (result ? "编辑结果" : "记录结果") + '</button></div></article>';
    }).join("") + '</div>';
}

historyPlan.addEventListener("change", () => {
  historyPlanId = historyPlan.value;
  renderRecords();
});

historyDetail.addEventListener("submit", async event => {
  if (event.target.id !== "history-order-form") return;
  event.preventDefault();
  const order = event.target.elements.order.value.trim();
  const planId = historyPlanId;
  if (order && !orderPattern.test(order)) {
    showFeedback("测试订单号仅支持字母、数字、下划线或横线。", true);
    return;
  }
  const saved = await changeRecords(records => {
    const plan = records.plans.find(item => item.id === planId);
    if (!plan || plan.orderId) return "此计划无法修改测试订单号，请重新选择。";
    plan.resultOrder = order;
  });
  if (saved) showFeedback(order ? "测试订单号已保存。" : "已清空测试订单号。");
});

function openResult(plan, point) {
  const result = plan.results?.[point.id];
  editingResult = {planId: plan.id, pointId: point.id, savedAt: result?.savedAt};
  byId("result-observation").textContent = point.sceneName + " · " + point.title;
  byId("result-expected").textContent = "预期　" + point.expected;
  byId("result-status").value = result?.status ?? "pending";
  byId("result-actual").value = result?.actual ?? "";
  byId("result-evidence").value = result?.evidence ?? "";
  byId("result-feedback").textContent = "";
  resultDialog.showModal();
}

historyDetail.addEventListener("click", event => {
  const button = event.target.closest("[data-observation-result], #prepare-report");
  if (!button) return;
  try {
    const plan = readRecords().plans.find(item => item.id === historyPlanId);
    if (!plan) {
      showFeedback("找不到此回归计划，请重新选择。", true);
      return;
    }
    if (button.id === "prepare-report") {
      openReport(plan);
      return;
    }
    const point = planObservations(plan).find(item => item.id === button.dataset.observationResult);
    if (point) openResult(plan, point);
  } catch {
    showFeedback("当前浏览器无法读取方舟记录。", true);
  }
});

byId("close-result").addEventListener("click", () => resultDialog.close());
byId("result-form").addEventListener("submit", async event => {
  event.preventDefault();
  const {planId, pointId, savedAt} = editingResult;
  const status = byId("result-status").value;
  const actual = byId("result-actual").value.trim();
  const evidence = byId("result-evidence").value.trim();
  const reportError = message => { byId("result-feedback").textContent = message; };
  if (status !== "pending" && !actual) {
    reportError("请填写实际结果。标记阻塞时，填写阻塞原因。");
    return;
  }
  const save = byId("result-save");
  save.disabled = true;
  const saved = await changeRecords(records => {
    const plan = records.plans.find(item => item.id === planId);
    if (!plan || !planObservations(plan).some(point => point.id === pointId)) return "该观察点已无法读取，请重新选择。";
    if (plan.results?.[pointId]?.savedAt !== savedAt) return "这条结果已在其他页面更新，请关闭窗口后重新打开。";
    plan.results ??= {};
    plan.results[pointId] = {status, actual, evidence, savedAt: new Date().toISOString()};
  }, reportError);
  save.disabled = false;
  if (saved) {
    resultDialog.close();
    showFeedback("观察结果已保存。");
  }
});

function reportBody(plan, generatedAt) {
  const observations = planObservations(plan);
  const lastResult = Object.values(plan.results ?? {}).map(result => result.savedAt).sort().at(-1);
  return '<h3>' + escapeText(reportPlanTitle(plan)) + '</h3><dl class="report-meta">' +
    '<div><dt>环境</dt><dd>方舟测试环境 · 人工记录</dd></div>' +
    '<div><dt>覆盖场景</dt><dd>' + escapeText(sequenceText(plan.scenes)) + '</dd></div>' +
    '<div><dt>测试订单</dt><dd>' + escapeText(reportOrder(plan) || "未记录") + '</dd></div>' +
    '<div><dt>生成时间</dt><dd>' + escapeText(formatArkTime.format(generatedAt)) + '（北京时间）</dd></div>' +
    '<div><dt>最近记录</dt><dd>' + escapeText(lastResult ? formatArkTime.format(new Date(lastResult)) : "未记录") + '</dd></div>' +
    '</dl><h4>执行结论</h4><p><strong>' + resultConclusion(plan) + '</strong></p><p>' + coverageSummary(plan) + '</p>' +
    '<h4>观察结果</h4><ol class="report-observations">' + observations.map(point => {
      const result = plan.results?.[point.id];
      return '<li><strong>' + escapeText(point.title) + '</strong><p>' + escapeText(point.sceneName) + ' · ' +
        escapeText(resultLabels[result?.status] ?? resultLabels.pending) + '</p><dl class="report-meta">' +
        '<div><dt>预期</dt><dd>' + escapeText(point.expected) + '</dd></div>' +
        '<div><dt>实际</dt><dd>' + escapeText(result?.actual || "未记录") + '</dd></div>' +
        '<div><dt>证据</dt><dd>' + escapeText(result?.evidence || "未附") + '</dd></div></dl></li>';
    }).join("") + '</ol>';
}

function openReport(plan) {
  const generatedAt = new Date();
  const body = reportBody(plan, generatedAt);
  reportSnapshot = {body, planId: plan.id};
  byId("report-content").innerHTML = body;
  reportDialog.showModal();
}

byId("close-report").addEventListener("click", () => reportDialog.close());
byId("download-report").addEventListener("click", () => {
  const report = '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>方舟回归测试报告</title><style>body{max-width:780px;margin:32px auto;padding:0 16px;' +
    'font:15px/1.6 system-ui,sans-serif;color:#182c34;overflow-wrap:anywhere}h1,h3,h4{color:#136451}' +
    '.report-meta div{display:grid;grid-template-columns:6em minmax(0,1fr);gap:8px;margin:4px 0}' +
    '.report-meta dd{margin:0;white-space:pre-wrap}.report-observations li{padding:10px 0;border-bottom:1px solid #dce6e3}' +
    '.report-observations p{margin:4px 0}</style></head><body><h1>方舟回归测试报告</h1>' + reportSnapshot.body + '</body></html>';
  const url = URL.createObjectURL(new Blob([report], {type: "text/html;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "方舟回归测试报告-" + reportSnapshot.planId.slice(0, 8) + ".html";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

window.addEventListener("storage", event => {
  if (event.key === storageKey || event.key === null) renderRecords();
});

const systemForm = byId("system-form");
const systemList = byId("systems-list");
let webSystems = [];
let editingSystem = null;
let systemsRequest = 0;
let savingSystem = false;

function editWebSystem(system) {
  editingSystem = system;
  systemForm.reset();
  byId("system-name").value = system?.name ?? "";
  byId("system-url").value = system?.url ?? "";
  byId("system-account").value = system?.account ?? "";
  byId("system-password").required = !system;
  byId("system-password").placeholder = system ? "已保存，留空保留原密码" : "输入测试账号密码";
  byId("system-form-title").textContent = system ? "编辑系统" : "添加系统";
  byId("system-cancel").hidden = !system;
  byId("system-message").textContent = "";
}

async function requestWebSystems(action, data = {}) {
  const request = ++systemsRequest;
  const response = await fetch("/api/ark-web-systems/" + action, {
    method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(data)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "无法读取系统配置。");
  if (request !== systemsRequest) return;
  webSystems = result.systems;
  byId("systems-count").textContent = webSystems.length + " 个";
  systemList.innerHTML = webSystems.map(system =>
    '<article class="pool-item"><h3>' + escapeText(system.name) + '</h3><p>' +
    escapeText(system.url) + '</p><p class="muted">账号 · ' + escapeText(system.account) +
    '</p><div class="run-actions"><button type="button" class="button-outline" data-system-edit="' +
    escapeText(system.id) + '">编辑</button><button type="button" class="button-outline delete-action" data-system-delete="' +
    escapeText(system.id) + '">删除</button></div></article>'
  ).join("") || '<p class="muted">暂无系统配置。</p>';
}

async function changeWebSystem(action, data) {
  if (savingSystem) return;
  savingSystem = true;
  systemForm.inert = true;
  systemList.inert = true;
  try {
    await requestWebSystems(action, data);
    if (action === "save" || editingSystem?.id === data.id) editWebSystem(null);
    byId("system-message").textContent = action === "save" ? "配置已保存。" : "配置已删除。";
  } catch (error) {
    byId("system-message").textContent = error.message;
  } finally {
    systemForm.inert = false;
    systemList.inert = false;
    savingSystem = false;
  }
}

systemForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = {name: byId("system-name").value, url: byId("system-url").value,
    account: byId("system-account").value, password: byId("system-password").value};
  if (editingSystem) Object.assign(data, {id: editingSystem.id, revision: editingSystem.revision});
  void changeWebSystem("save", data);
});
byId("system-cancel").addEventListener("click", () => editWebSystem(null));
systemList.addEventListener("click", event => {
  const button = event.target.closest("[data-system-edit], [data-system-delete]");
  if (!button) return;
  const system = webSystems.find(item => item.id === (button.dataset.systemEdit || button.dataset.systemDelete));
  if (!system) return;
  if (button.dataset.systemEdit) {
    editWebSystem(system);
    byId("system-name").focus();
  } else if (window.confirm("删除「" + system.name + "」的地址和登录配置？")) {
    void changeWebSystem("delete", {id: system.id, revision: system.revision});
  }
});

function switchView() {
  const tabs = document.querySelectorAll("[data-view]");
  const requested = location.hash.slice(1);
  const view = Array.from(tabs).some(tab => tab.dataset.view === requested) ? requested : "scenarios";
  for (const tab of tabs) {
    const selected = tab.dataset.view === view;
    byId(tab.dataset.view).hidden = !selected;
    if (selected) {
      tab.setAttribute("aria-current", "page");
      byId("ark-title").textContent = tab.querySelector("strong").textContent;
      byId("ark-subtitle").textContent = tab.dataset.summary;
    } else {
      tab.removeAttribute("aria-current");
    }
  }
  if (view === "map") void loadMap();
  if (view === "web-systems" && !savingSystem) {
    requestWebSystems("list").catch(error => { byId("system-message").textContent = error.message; });
  }
  if (view === "pool" || view === "plans" || view === "history") renderRecords();
}

window.addEventListener("hashchange", switchView);
renderScenarios();
renderScenarioDetail();
switchView();
