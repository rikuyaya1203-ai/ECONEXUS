(function () {
  "use strict";
  const WM = globalThis.WaterMeter;
  const $ = (id) => document.getElementById(id);
  let armed = false;
  let armTimer = null;

  const plural = (n) => n + (n === 1 ? " message" : " messages");

  async function render() {
    const [counts, prefs, bySite] = await Promise.all([WM.loadCounts(), WM.loadPrefs(), WM.loadTodayBySite()]);
    const today = counts[WM.dateKey()] || 0;
    const week = WM.sumLastDays(counts, 7);
    const all = Object.values(counts).reduce((a, b) => a + b, 0);
    const t = WM.estimateMl(today, prefs.includeIndirect);
    const w = WM.estimateMl(week, prefs.includeIndirect);
    const a = WM.estimateMl(all, prefs.includeIndirect);

    $("todayRange").textContent = today ? WM.formatRange(t.low, t.high) : "0 mL";
    $("todayNote").textContent = today
      ? plural(today) + ", up to " + WM.describe(t.high)
      : "No messages counted yet. Send one on ChatGPT, Claude, or Gemini.";

    $("siteNote").textContent = Object.entries(bySite)
      .filter((e) => e[1] > 0)
      .sort((a, b) => b[1] - a[1])
      .map((e) => (WM.SITE_LABELS[e[0]] || e[0]) + " " + e[1])
      .join(", ");

    const lowPct = Math.min(100, (t.low / WM.BOTTLE_ML) * 100);
    const highPct = Math.min(100, (t.high / WM.BOTTLE_ML) * 100);
    $("barLow").style.width = (today ? Math.max(lowPct, 1.5) : 0) + "%";
    $("barHigh").style.width = highPct + "%";
    $("barCap").textContent = !today
      ? "Compared with a 500 mL water bottle"
      : t.high >= WM.BOTTLE_ML
        ? "At the high estimate, more than a 500 mL bottle"
        : "At most " + Math.max(1, Math.round(highPct)) + "% of a 500 mL bottle";

    $("weekCount").textContent = "(" + plural(week) + ")";
    $("weekRange").textContent = week ? WM.formatRange(w.low, w.high) : "0 mL";
    $("allCount").textContent = "(" + plural(all) + ")";
    $("allRange").textContent = all ? WM.formatRange(a.low, a.high) : "0 mL";

    $("optIndirect").checked = prefs.includeIndirect;
    $("optBadge").checked = prefs.showBadge;
  }

  async function onPref() {
    await WM.savePrefs({ includeIndirect: $("optIndirect").checked, showBadge: $("optBadge").checked });
  }

  $("optIndirect").addEventListener("change", onPref);
  $("optBadge").addEventListener("change", onPref);

  $("reset").addEventListener("click", async () => {
    const btn = $("reset");
    if (!armed) {
      armed = true;
      btn.textContent = "Click again to erase counts everywhere";
      btn.classList.add("armed");
      armTimer = setTimeout(disarm, 4000);
      return;
    }
    disarm();
    await WM.resetCounts();
  });

  function disarm() {
    armed = false;
    clearTimeout(armTimer);
    $("reset").textContent = "Reset counts on all devices";
    $("reset").classList.remove("armed");
  }

  async function checkPage() {
    const el = $("pageStatus");
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const res = await chrome.tabs.sendMessage(tabs[0].id, { type: "wm-status" });
      if (!res) throw new Error("no reply");
      const label = WM.SITE_LABELS[res.site] || res.site;
      const how = res.pageCounting ? "" : " Messages are counted when you press send.";
      el.textContent = res.seen > 0
        ? label + ": connected. I can see " + res.seen + " of your messages on this page." + how
        : label + ": connected, but I can't find any of your messages on this page yet. I will still count a message when you press send." + how;
    } catch (e) {
      el.textContent = "Not running on this tab. Open ChatGPT, Claude, or Gemini, then reload the tab.";
    }
  }

  $("openEarth").addEventListener("click", () => {
    chrome.tabs.create({ url: chrome.runtime.getURL("earth.html") });
    window.close();
  });

  $("openPlanet").addEventListener("click", () => {
    chrome.tabs.create({ url: chrome.runtime.getURL("planet.html") });
    window.close();
  });

  chrome.storage.onChanged.addListener(render);
  render();
  checkPage();
})();
