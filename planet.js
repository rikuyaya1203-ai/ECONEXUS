(function () {
  "use strict";
  const WM = globalThis.WaterMeter;
  const A = globalThis.Aqua;
  const NS = "http://www.w3.org/2000/svg";
  const $ = (id) => document.getElementById(id);

  let state = A.defaultState();
  let selected = null;
  let toastTimer = null;
  let resetArmed = false;
  let resetTimer = null;

  function svg(name, attrs, text) {
    const e = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach((k) => e.setAttribute(k, attrs[k]));
    if (text != null) e.textContent = text;
    return e;
  }

  // 12 plots: an inner ring of 6 and an outer ring of 6
  const SLOTS = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    SLOTS.push({ x: 200 + Math.cos(a) * 52, y: 200 + Math.sin(a) * 52 });
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2 + Math.PI / 6;
    SLOTS.push({ x: 200 + Math.cos(a) * 98, y: 200 + Math.sin(a) * 98 });
  }

  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
  }

  function drawPlanet() {
    const root = $("planet");
    root.textContent = "";
    const stage = A.stageFor(state.earned).n;
    const ocean = ["#3f7f96", "#2f8aa0", "#2a93a6", "#25a0b0"][stage - 1];
    const land = ["#b9a46c", "#7fae5a", "#5f9f4e", "#4aa857"][stage - 1];

    for (let i = 0; i < 34; i++) {
      const x = (i * 97) % 400, y = (i * 53 + 17) % 400;
      if (Math.hypot(x - 200, y - 200) < 168) continue;
      root.appendChild(svg("circle", { cx: x, cy: y, r: 0.6 + (i % 3) * 0.4, fill: "#cfe6ea", opacity: 0.6 }));
    }
    if (stage === 4) {
      root.appendChild(svg("circle", { cx: 200, cy: 200, r: 162, fill: "none", stroke: "#e8c98a", "stroke-width": 2, opacity: 0.5 }));
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        root.appendChild(svg("text", { x: 200 + Math.cos(a) * 180, y: 200 + Math.sin(a) * 180, "font-size": 14, "text-anchor": "middle", "dominant-baseline": "central", "aria-hidden": "true" }, "\u2728"));
      }
    }
    root.appendChild(svg("circle", { cx: 200, cy: 200, r: 150, fill: ocean }));
    root.appendChild(svg("circle", { cx: 200, cy: 200, r: 134, fill: land }));

    // automatic growth around the rim (depends on stage)
    const n = [4, 10, 16, 22][stage - 1];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + 0.3;
      const r = 126 + (i % 3) * 2;
      root.appendChild(svg("circle", { cx: 200 + Math.cos(a) * r, cy: 200 + Math.sin(a) * r, r: 3.5, fill: i % 2 ? "#2f6b3a" : "#3f8a4a" }));
    }
    if (stage >= 2) {
      [[0.9, 118], [3.6, 118]].forEach((p) => {
        root.appendChild(svg("ellipse", { cx: 200 + Math.cos(p[0]) * p[1], cy: 200 + Math.sin(p[0]) * p[1], rx: 14, ry: 8, fill: ocean }));
      });
    }
    if (stage >= 3) {
      [[2.2, "\uD83D\uDC07"], [4.4, "\uD83E\uDD8B"], [5.6, "\uD83D\uDC26"]].forEach((p) => {
        root.appendChild(svg("text", { x: 200 + Math.cos(p[0]) * 120, y: 200 + Math.sin(p[0]) * 120, "font-size": 14, "text-anchor": "middle", "dominant-baseline": "central", "aria-hidden": "true" }, p[1]));
      });
    }

    SLOTS.forEach((s, i) => {
      const type = state.placed[i];
      const g = svg("g", { class: "slot" + (selected === i ? " sel" : ""), role: "button", tabindex: "0",
        "aria-label": "Plot " + (i + 1) + ", " + (type ? A.ITEMS[type].label : "empty") });
      g.appendChild(svg("circle", { class: "ring", cx: s.x, cy: s.y, r: 19, fill: type ? "rgba(8,22,29,.25)" : "rgba(255,255,255,.12)", stroke: "#e6f1f0", "stroke-opacity": 0.55, "stroke-width": 1.5, "stroke-dasharray": "4 3" }));
      if (type) g.appendChild(svg("text", { x: s.x, y: s.y + 1, "font-size": 26, "text-anchor": "middle", "dominant-baseline": "central" }, A.ITEMS[type].icon));
      g.addEventListener("click", () => selectSlot(i));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectSlot(i); } });
      root.appendChild(g);
    });
  }

  function renderStatus() {
    const st = A.stageFor(state.earned), nx = A.nextStage(state.earned);
    $("pts").textContent = state.points;
    $("stageName").textContent = "Stage " + st.n + ": " + st.name;
    $("stageText").textContent = st.text;
    const pct = nx ? Math.round(((state.earned - st.at) / (nx.at - st.at)) * 100) : 100;
    $("stageFill").style.width = pct + "%";
    $("stageNext").textContent = nx
      ? (nx.at - state.earned) + " more points to Stage " + nx.n + " (" + nx.name + ")"
      : "Your planet is in full bloom. More areas will arrive in later versions.";
  }

  function renderTray() {
    const tray = $("tray");
    tray.textContent = "";
    const stage = A.stageFor(state.earned).n;
    Object.keys(A.ITEMS).forEach((type) => {
      const it = A.ITEMS[type];
      const check = selected === null ? { ok: false, reason: "Select a plot on the planet first." } : A.canPlace(state, selected, type);
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn";
      b.dataset.item = type;
      b.disabled = !check.ok;
      b.title = check.ok ? "Place " + it.label : check.reason;
      b.appendChild(document.createTextNode(it.icon + " " + it.label));
      const sub = document.createElement("span");
      sub.className = "sub";
      sub.textContent = stage < it.stage ? "Unlocks at Stage " + it.stage : it.cost + " points";
      b.appendChild(sub);
      b.addEventListener("click", () => act(() => A.place(state, selected, type)));
      tray.appendChild(b);
    });
    const rm = $("removeBtn");
    const placed = selected !== null && state.placed[selected];
    rm.hidden = !placed;
    if (placed) rm.textContent = "Remove " + A.ITEMS[placed].label + " (get " + A.ITEMS[placed].cost + " points back)";
    $("hint").textContent = selected === null
      ? "Select a plot on the planet, then choose what to place."
      : placed ? "Plot " + (selected + 1) + " is in use." : "Plot " + (selected + 1) + " selected. Choose what to place.";
  }

  function renderLearn() {
    const key = WM.dateKey();
    const f = A.factFor(key);
    $("factText").textContent = f.text;
    $("factSrc").textContent = "Source: " + f.source;
    const done = state.lastLearn === key;
    $("learnBtn").disabled = done;
    $("learnBtn").textContent = done ? "Read today. Come back tomorrow." : "I read it (+5 points)";
  }

  async function renderWater() {
    try {
      const [counts, prefs] = await Promise.all([WM.loadCounts(), WM.loadPrefs()]);
      const n = counts[WM.dateKey()] || 0;
      const e = WM.estimateMl(n, prefs.includeIndirect);
      $("waterRange").textContent = n ? WM.formatRange(e.low, e.high) : "0 mL";
      $("waterNote").textContent = n
        ? n + (n === 1 ? " message" : " messages") + " counted today, up to " + WM.describe(e.high) + ". An estimate, not a measurement."
        : "No messages counted yet today. The counter runs on ChatGPT, Claude, and Gemini.";
    } catch (err) {
      $("waterNote").textContent = "Could not read the message counter.";
    }
  }

  function renderAll() { drawPlanet(); renderStatus(); renderTray(); renderLearn(); }

  function selectSlot(i) { selected = i; drawPlanet(); renderTray(); }

  async function act(fn) {
    state = await A.load();
    const before = A.stageFor(state.earned).n;
    const res = fn();
    if (res && res.message) toast(res.message);
    await A.save(state);
    const after = A.stageFor(state.earned);
    if (after.n > before) toast("Your planet reached Stage " + after.n + ": " + after.name + "!");
    renderAll();
  }

  $("removeBtn").addEventListener("click", () => { if (selected !== null) act(() => A.removeAt(state, selected)); });
  $("learnBtn").addEventListener("click", () => act(() => {
    const g = A.claimLearn(state, WM.dateKey());
    return { message: g ? "+" + g + " points for reading today's fact." : "Already collected today." };
  }));
  $("resetBtn").addEventListener("click", async () => {
    const btn = $("resetBtn");
    if (!resetArmed) {
      resetArmed = true;
      btn.textContent = "Click again to erase your planet";
      btn.classList.add("armed");
      resetTimer = setTimeout(disarm, 4000);
      return;
    }
    disarm();
    await A.reset();
    state = A.defaultState();
    selected = null;
    renderAll();
    toast("Planet reset.");
  });
  function disarm() {
    resetArmed = false;
    clearTimeout(resetTimer);
    $("resetBtn").textContent = "Reset my planet";
    $("resetBtn").classList.remove("armed");
  }

  chrome.storage.onChanged.addListener(async (changes) => {
    if (changes[A.KEY]) { state = await A.load(); renderAll(); }
    renderWater();
  });

  (async function init() {
    try { state = await A.load(); } catch (e) { toast("Could not load your planet."); }
    const gain = A.claimVisit(state, WM.dateKey());
    if (gain) {
      try { await A.save(state); } catch (e) { /* shown below */ }
      toast("Welcome back! +" + gain + " points for today's visit.");
    }
    renderAll();
    renderWater();
  })();
})();
