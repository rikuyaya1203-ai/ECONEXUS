// Competition tab inside the popup. Uses textContent only (never innerHTML).
(function () {
  "use strict";
  const WM = globalThis.WaterMeter, C = globalThis.Competition, A = globalThis.Aqua;
  const $ = (id) => document.getElementById(id);
  const plural = (n) => n + (n === 1 ? " message" : " messages");
  let state = C.defaultState();
  let ready = false;

  function showTab(name) {
    const comp = name === "comp";
    $("tabMeter").hidden = comp; $("tabComp").hidden = !comp;
    $("tabMeterBtn").classList.toggle("on", !comp); $("tabCompBtn").classList.toggle("on", comp);
    $("tabMeterBtn").setAttribute("aria-selected", String(!comp));
    $("tabCompBtn").setAttribute("aria-selected", String(comp));
    if (comp) refresh();
  }
  $("tabMeterBtn").addEventListener("click", () => showTab("meter"));
  $("tabCompBtn").addEventListener("click", () => showTab("comp"));

  function li(cls, left, right) {
    const e = document.createElement("li");
    if (cls) e.className = cls;
    const a = document.createElement("span"), b = document.createElement("span");
    a.textContent = left; b.textContent = right;
    e.appendChild(a); e.appendChild(b);
    return e;
  }

  const LABEL = { win: "WINNING", draw: "DRAW", loss: "LOSING", none: "NO MESSAGES YET" };
  const NOTE = {
    win: "You are under your daily budget. Keep it up.",
    draw: "Close to your budget. A few more messages could tip it.",
    loss: "Over budget today. Fewer or lighter requests would turn it around.",
    none: "A day needs at least 1 counted message to be judged.",
  };

  async function refresh() {
    const today = WM.dateKey();
    const [days, prefs] = await Promise.all([WM.loadDaysBySite(), WM.loadPrefs()]);
    state = await C.load();
    const results = C.settle(state, days, today);
    if (results.length || !ready) await C.save(state);
    ready = true;

    const bySite = days[today] || {};
    const msgs = C.total(bySite);
    const lv = C.live(msgs);

    $("coins").textContent = state.coins;
    $("score").textContent = lv.score == null ? "\u2014" : lv.score + "/100";
    const b = $("liveBadge");
    b.textContent = LABEL[lv.status];
    b.className = "badge " + (lv.status === "none" ? "" : lv.status);
    $("liveNote").textContent = NOTE[lv.status] + " Final result is settled tomorrow.";
    $("budgetFill").style.width = Math.min(100, Math.round(lv.ratio * 100)) + "%";
    $("budgetCap").textContent = msgs
      ? "About " + Math.round(lv.ratio * 100) + "% of your " + C.BUDGET_ML + " mL daily budget (high estimate, " + plural(msgs) + ")"
      : "Daily budget: " + C.BUDGET_ML + " mL (high estimate)";

    // platform rows: chosen platforms are shown; the result always counts all of them
    const box = $("platforms");
    box.textContent = "";
    C.PLATFORMS.forEach((p) => {
      const row = document.createElement("label");
      const cb = document.createElement("input");
      cb.type = "checkbox"; cb.checked = state.platforms.indexOf(p) !== -1;
      cb.addEventListener("change", async () => {
        state = await C.load();
        const set = new Set(state.platforms);
        if (cb.checked) set.add(p); else set.delete(p);
        state.platforms = C.PLATFORMS.filter((x) => set.has(x));
        await C.save(state);
        refresh();
      });
      const name = document.createElement("span");
      name.textContent = WM.SITE_LABELS[p];
      const n = document.createElement("span");
      n.className = "n";
      const c = bySite[p] || 0;
      n.textContent = c ? plural(c) + ", " + Math.round(C.usedMl(c) / C.BUDGET_ML * 100) + "% of budget" : "0 messages";
      row.appendChild(cb); row.appendChild(name); row.appendChild(n);
      box.appendChild(row);
    });

    const paid = C.paidThisWeek(state, today);
    $("weekNote").textContent = "Paid wins this week: " + paid + " of " + C.WEEKLY_PAID_WINS + ". The platform tick boxes choose which rows you see; your result always counts all your messages.";
    $("exchange").disabled = state.coins < C.COINS_PER_BLOCK;

    // community: demo rows only
    const wins = C.winsThisWeek(state, today);
    const rows = [["Sample_A", 4], ["Sample_B", 3], ["You", wins], ["Sample_C", 1]].sort((a, b) => b[1] - a[1]);
    const board = $("board"); board.textContent = "";
    rows.forEach((r, i) => board.appendChild(li(r[0] === "You" ? "me" : "", (i + 1) + ". " + r[0], r[1] + (r[1] === 1 ? " win" : " wins"))));

    const hist = $("hist"); hist.textContent = "";
    if (!state.log.length) hist.appendChild(li("", "No results yet.", "Your first day is judged tomorrow."));
    state.log.slice(0, 6).forEach((e) => {
      if (e.type === "convert") hist.appendChild(li("", e.d + " exchange", e.coins + " coins"));
      else hist.appendChild(li(e.type, e.d + " " + e.type.toUpperCase() + " (" + e.score + "/100)",
        e.coins ? "+" + e.coins : e.capped ? "weekly limit" : "0"));
    });
  }

  $("exchange").addEventListener("click", async () => {
    try {
      state = await C.load();
      const aqua = await A.load();
      const res = C.convert(state, aqua, WM.dateKey());
      if (res.ok) { await A.save(aqua); await C.save(state); }
      $("compMsg").textContent = res.message;
    } catch (e) { $("compMsg").textContent = "Could not exchange coins."; }
    refresh();
  });

  chrome.storage.onChanged.addListener(() => { if (!$("tabComp").hidden) refresh(); });
})();
