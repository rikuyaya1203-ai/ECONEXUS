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

  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
  }

  // ---- globe ----
  const G = globalThis.Globe;
  const canvas = $("planet");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const off = document.createElement("canvas");
  off.width = off.height = W;
  const octx = off.getContext("2d");
  const img = octx.createImageData(W, W);
  const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  const reduced = !!(globalThis.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const world = G.makeWorld();
  let tex = null;
  let rot = 0.9, tilt = 0.32, cloudRot = 0, targetRot = null;
  let hover = false, dragging = false, dragX = 0, dragMoved = 0, dirty = true, lastT = 0;

  const stars = document.createElement("canvas");
  stars.width = stars.height = W;
  (function drawStars() {
    const s = stars.getContext("2d");
    for (let i = 0; i < 90; i++) {
      const x = (i * 97 + (i * i) % 53) % W, y = (i * 61 + (i * 7) % 89) % W;
      s.globalAlpha = 0.35 + ((i * 13) % 6) / 10;
      s.fillStyle = i % 9 === 0 ? "#ffe9b8" : "#d6ecf2";
      s.beginPath();
      s.arc(x, y, 0.5 + (i % 4) * 0.35, 0, 6.2832);
      s.fill();
    }
  })();

  function angDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return d;
  }

  function drawPlots() {
    const R = W / 2 / 1.08;
    for (let i = 0; i < A.SLOT_COUNT; i++) {
      const v = G.project(i, rot, tilt);
      if (v[2] < 0.1) continue;
      const x = W / 2 + v[0] * R, y = W / 2 - v[1] * R, s = 0.5 + 0.5 * v[2];
      const type = state.placed[i], sel = selected === i;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (v[2] - 0.1) * 3);
      ctx.beginPath();
      ctx.arc(x, y, 16 * s, 0, 6.2832);
      ctx.fillStyle = type ? "rgba(8,22,29,.3)" : "rgba(255,255,255,.14)";
      ctx.fill();
      ctx.lineWidth = sel ? 3 : 1.5;
      ctx.strokeStyle = sel ? "#e8c98a" : "rgba(255,255,255,.75)";
      if (!type) ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (type) {
        ctx.font = Math.round(24 * s) + "px " + EMOJI;
        ctx.fillText(A.ITEMS[type].icon, x, y + 1);
      } else {
        ctx.font = "600 " + Math.round(12 * s) + "px system-ui, sans-serif";
        ctx.fillStyle = "rgba(255,255,255,.9)";
        ctx.fillText(String(i + 1), x, y + 1);
      }
      ctx.restore();
    }
  }

  function draw() {
    if (!tex) return;
    G.renderSphere(img.data, W, W, tex, world, { rot, tilt, cloudRot, stage: A.stageFor(state.earned).n });
    octx.putImageData(img, 0, 0);
    ctx.clearRect(0, 0, W, W);
    ctx.drawImage(stars, 0, 0);
    ctx.drawImage(off, 0, 0);
    drawPlots();
  }

  function frame(t) {
    requestAnimationFrame(frame);
    if (t - lastT < 45) return; // about 20 frames per second
    const dt = Math.min(0.1, (t - lastT) / 1000);
    lastT = t;
    let changed = dirty;
    if (targetRot !== null) {
      const d = angDiff(targetRot, rot);
      if (Math.abs(d) < 0.004) { rot = targetRot; targetRot = null; }
      else rot += d * Math.min(1, dt * 6);
      changed = true;
    } else if (!reduced && !hover && !dragging && selected === null && !document.hidden) {
      rot += dt * 0.11;
      cloudRot += dt * 0.14;
      changed = true;
    }
    if (changed) { dirty = false; draw(); }
  }

  function plotAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = W / (rect.width || W);
    const x = (clientX - rect.left) * sx, y = (clientY - rect.top) * sx, R = W / 2 / 1.08;
    let best = -1, bestD = 26;
    for (let i = 0; i < A.SLOT_COUNT; i++) {
      const v = G.project(i, rot, tilt);
      if (v[2] < 0.1) continue;
      const d = Math.hypot(W / 2 + v[0] * R - x, W / 2 - v[1] * R - y);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  canvas.addEventListener("pointerdown", (e) => { dragging = true; dragX = e.clientX; dragMoved = 0; targetRot = null; try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* not needed for clicks */ } });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragX;
    dragX = e.clientX;
    dragMoved += Math.abs(dx);
    rot += dx * 0.009;
    dirty = true;
  });
  canvas.addEventListener("pointerup", (e) => {
    const wasClick = dragging && dragMoved < 5;
    dragging = false;
    if (wasClick) { const i = plotAt(e.clientX, e.clientY); if (i >= 0) selectSlot(i); }
  });
  canvas.addEventListener("pointercancel", () => { dragging = false; });
  canvas.addEventListener("pointerenter", () => { hover = true; });
  canvas.addEventListener("pointerleave", () => { hover = false; dragging = false; });

  function renderPlots() {
    const list = $("plotList");
    list.textContent = "";
    for (let i = 0; i < A.SLOT_COUNT; i++) {
      const type = state.placed[i];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "plot" + (selected === i ? " sel" : "");
      b.textContent = type ? A.ITEMS[type].icon : String(i + 1);
      b.setAttribute("aria-label", "Plot " + (i + 1) + ", " + (type ? A.ITEMS[type].label : "empty"));
      b.setAttribute("aria-pressed", selected === i ? "true" : "false");
      b.addEventListener("click", () => selectSlot(i));
      list.appendChild(b);
    }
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

  function renderAll() {
    tex = G.paintTexture(world, A.stageFor(state.earned).n, state.placed);
    dirty = true;
    renderStatus(); renderPlots(); renderTray(); renderLearn();
  }

  function selectSlot(i) {
    selected = i;
    targetRot = -G.plotLon(i);
    dirty = true;
    renderPlots(); renderTray();
  }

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
    requestAnimationFrame(frame);
  })();
})();
