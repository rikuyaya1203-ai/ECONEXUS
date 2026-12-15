// Shared by the content script (page badge) and the popup.
// Figures: OpenAI, "Inference Water and Energy Use" (Dec 9, 2026), July 2026 data.
// Low  = median query.  High = mean query (includes heavy tasks).
// Indirect water is the U.S. power-grid estimate (low excludes hydropower, high includes it).
// These are published company estimates, not measurements of your own messages.
(function (root) {
  "use strict";

  const PER_QUERY_ML = {
    direct: { low: 0.002, high: 0.97 },
    indirect: { low: 0.55, high: 11 },
  };
  const TEASPOON_ML = 4.93;
  const BOTTLE_ML = 500;
  const SITE_LABELS = { chatgpt: "ChatGPT", claude: "Claude", gemini: "Gemini" };
  const KEEP_DAYS = 60; // older days are folded into one total to stay under the sync quota

  function estimateMl(queries, includeIndirect) {
    const low = PER_QUERY_ML.direct.low + (includeIndirect ? PER_QUERY_ML.indirect.low : 0);
    const high = PER_QUERY_ML.direct.high + (includeIndirect ? PER_QUERY_ML.indirect.high : 0);
    return { low: queries * low, high: queries * high };
  }

  function formatMl(ml) {
    if (ml <= 0) return "0 mL";
    if (ml < 0.01) return "<0.01 mL";
    if (ml < 10) return Number(ml.toFixed(2)) + " mL";
    if (ml < 100) return Number(ml.toFixed(1)) + " mL";
    if (ml < 1000) return Math.round(ml) + " mL";
    return Number((ml / 1000).toFixed(2)) + " L";
  }

  function formatRange(low, high) {
    return formatMl(low) + " to " + formatMl(high);
  }

  function describe(ml) {
    if (ml < 0.05) return "less than a drop";
    if (ml < TEASPOON_ML) return "under a teaspoon";
    if (ml < BOTTLE_ML) {
      const t = Math.round(ml / TEASPOON_ML);
      return "about " + t + (t === 1 ? " teaspoon" : " teaspoons");
    }
    const b = ml / BOTTLE_ML;
    return "about " + (b < 10 ? b.toFixed(1) : Math.round(b)) + " water bottles";
  }

  function dateKey(d) {
    d = d || new Date();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function sumLastDays(counts, n) {
    let total = 0;
    for (let i = 0; i < n; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      total += counts[dateKey(d)] || 0;
    }
    return total;
  }

  // ---- Storage -------------------------------------------------------------
  // Counts and settings live in chrome.storage.sync, so the browser account
  // (Chrome or Edge sync) backs them up and carries them to your other devices.
  // Each device writes only its own keys ("d:<date>:<device>"), so two devices
  // never overwrite each other; totals are summed when read.

  const DAY_KEY = /^d:(\d{4}-\d{2}-\d{2}):([^:]+)(?::([^:]+))?$/;
  let migration = null;

  async function deviceId() {
    const r = await chrome.storage.local.get({ wm_device: null });
    if (r.wm_device) return r.wm_device;
    const id = Math.random().toString(36).slice(2, 8);
    await chrome.storage.local.set({ wm_device: id });
    return id;
  }

  // v0.1 kept counts in local storage. Move them into sync once per device.
  function migrate() {
    if (!migration) {
      migration = (async () => {
        const loc = await chrome.storage.local.get({ wm_counts: null, wm_prefs: null, wm_migrated: false });
        if (loc.wm_migrated) return;
        await chrome.storage.local.set({ wm_migrated: true });
        const dev = await deviceId();
        const items = {};
        if (loc.wm_counts) {
          for (const [day, n] of Object.entries(loc.wm_counts)) {
            if (/^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(n) && n > 0) items["d:" + day + ":" + dev + ":chatgpt"] = n;
          }
        }
        if (loc.wm_prefs) {
          const existing = await chrome.storage.sync.get({ wm_prefs: null });
          if (!existing.wm_prefs) items.wm_prefs = loc.wm_prefs;
        }
        if (Object.keys(items).length) await chrome.storage.sync.set(items);
        await chrome.storage.local.remove(["wm_counts", "wm_prefs"]);
      })().catch(() => { migration = null; });
    }
    return migration;
  }

  async function loadCounts() {
    await migrate();
    const all = await chrome.storage.sync.get(null);
    const counts = {};
    for (const [k, v] of Object.entries(all)) {
      const m = DAY_KEY.exec(k);
      if (m) counts[m[1]] = (counts[m[1]] || 0) + v;
      else if (k.startsWith("a:")) counts.archived = (counts.archived || 0) + v;
    }
    return counts;
  }

  // Every day's counts split by chatbot: { "2026-12-14": { chatgpt: 5, claude: 2 } }
  async function loadDaysBySite() {
    await migrate();
    const all = await chrome.storage.sync.get(null);
    const out = {};
    for (const [k, v] of Object.entries(all)) {
      const m = DAY_KEY.exec(k);
      if (!m) continue;
      const site = m[3] || "chatgpt";
      out[m[1]] = out[m[1]] || {};
      out[m[1]][site] = (out[m[1]][site] || 0) + v;
    }
    return out;
  }

  async function loadTodayBySite() {
    await migrate();
    const all = await chrome.storage.sync.get(null);
    const today = dateKey();
    const bySite = {};
    for (const [k, v] of Object.entries(all)) {
      const m = DAY_KEY.exec(k);
      if (m && m[1] === today) {
        const site = m[3] || "chatgpt";
        bySite[site] = (bySite[site] || 0) + v;
      }
    }
    return bySite;
  }

  async function pruneOwn(dev) {
    const all = await chrome.storage.sync.get(null);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - KEEP_DAYS);
    const cutKey = dateKey(cutoff);
    let moved = 0;
    const remove = [];
    for (const [k, v] of Object.entries(all)) {
      const m = DAY_KEY.exec(k);
      if (m && m[2] === dev && m[1] < cutKey) { moved += v; remove.push(k); }
    }
    if (!remove.length) return;
    const ak = "a:" + dev;
    await chrome.storage.sync.set({ [ak]: (all[ak] || 0) + moved });
    await chrome.storage.sync.remove(remove);
  }

  async function addQueries(n, site) {
    await migrate();
    const dev = await deviceId();
    const key = "d:" + dateKey() + ":" + dev + ":" + (site || "chatgpt");
    const cur = await chrome.storage.sync.get(key);
    await chrome.storage.sync.set({ [key]: (cur[key] || 0) + n });
    await pruneOwn(dev);
  }

  async function resetCounts() {
    const all = await chrome.storage.sync.get(null);
    const remove = Object.keys(all).filter((k) => DAY_KEY.test(k) || k.startsWith("a:"));
    if (remove.length) await chrome.storage.sync.remove(remove);
  }

  async function loadPrefs() {
    await migrate();
    const r = await chrome.storage.sync.get({ wm_prefs: {} });
    return Object.assign({ includeIndirect: true, showBadge: true }, r.wm_prefs);
  }

  async function savePrefs(prefs) {
    await chrome.storage.sync.set({ wm_prefs: prefs });
  }

  root.WaterMeter = {
    PER_QUERY_ML, TEASPOON_ML, BOTTLE_ML, SITE_LABELS,
    estimateMl, formatMl, formatRange, describe,
    dateKey, sumLastDays,
    loadCounts, loadTodayBySite, loadDaysBySite, addQueries, resetCounts, loadPrefs, savePrefs,
  };
})(globalThis);
