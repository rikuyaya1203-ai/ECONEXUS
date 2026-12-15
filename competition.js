// ECONEXUS Competition: local prototype (V1.0). No network, no message text.
// A "day" is judged once it is over, using the same published-estimate method as the Water Meter.
// Coins are a LOCAL prototype wallet: the owner can edit browser storage, so real rewards and
// real global rankings will need a server that validates results.
(function (root) {
  "use strict";

  const KEY = "comp_state";
  const PLATFORMS = ["chatgpt", "claude", "gemini"];
  const BUDGET_ML = 500;          // daily budget, judged on the HIGH estimate incl. power-plant water
  const WIN_RATIO = 0.95;         // at or under 95% of budget = WIN
  const LOSE_RATIO = 1.05;        // over 105% of budget = LOSS, in between = DRAW
  const WIN_COINS = 500;
  const WEEKLY_PAID_WINS = 4;     // max wins per Mon-Sun week that pay coins
  const MAX_LOG = 30;
  const MAX_CATCHUP_DAYS = 14;
  const COINS_PER_BLOCK = 100;    // exchange: 100 coins ...
  const POINTS_PER_BLOCK = 5;     // ... = 5 AQUA points (same as one daily visit)
  const FALLBACK_HIGH = 0.97 + 11;

  function defaultState() {
    return { coins: 0, wins: 0, lastSettled: null, paidByWeek: {}, platforms: PLATFORMS.slice(), log: [] };
  }

  // ---- dates (all "YYYY-MM-DD" local-day keys, same format as the Water Meter) ----
  function parse(k) { const p = k.split("-").map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); }
  function fmt(ms) {
    const d = new Date(ms);
    return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0");
  }
  function addDays(k, n) { return fmt(parse(k) + n * 86400000); }
  function weekKey(k) { const ms = parse(k); const dow = (new Date(ms).getUTCDay() + 6) % 7; return fmt(ms - dow * 86400000); }

  // ---- scoring ----
  function highPerQuery() {
    const W = root.WaterMeter;
    return W ? W.PER_QUERY_ML.direct.high + W.PER_QUERY_ML.indirect.high : FALLBACK_HIGH;
  }
  function usedMl(msgs) { return msgs * highPerQuery(); }
  function ratio(msgs) { return usedMl(msgs) / BUDGET_ML; }
  function judge(r) { return r <= WIN_RATIO ? "win" : r <= LOSE_RATIO ? "draw" : "loss"; }
  // 100 = nothing used, 50 = exactly on budget, 0 = double the budget
  function scoreFor(r) { return Math.max(0, Math.min(100, Math.round(100 * (1 - r / 2)))); }
  function total(bySite) { return Object.values(bySite || {}).reduce((a, b) => a + b, 0); }

  // Live status for a day that is still running
  function live(msgs) {
    if (!msgs) return { status: "none", score: null, ratio: 0 };
    const r = ratio(msgs);
    return { status: judge(r), score: scoreFor(r), ratio: r };
  }

  function pushLog(state, entry) {
    state.log.unshift(entry);
    if (state.log.length > MAX_LOG) state.log.length = MAX_LOG;
  }

  // Settles every finished day since the last settlement. Days with 0 messages are skipped
  // (no win, no loss). Returns the new results. byDay = { date: { site: count } }.
  function settle(state, byDay, today) {
    const yesterday = addDays(today, -1);
    if (!state.lastSettled) { state.lastSettled = yesterday; return []; } // starts fresh, no backfill
    let d = addDays(state.lastSettled, 1);
    const earliest = addDays(today, -MAX_CATCHUP_DAYS);
    if (d < earliest) d = earliest;
    const results = [];
    for (; d <= yesterday; d = addDays(d, 1)) {
      const msgs = total(byDay[d]);
      if (!msgs) continue;
      const r = ratio(msgs), res = judge(r);
      let coins = 0, capped = false;
      if (res === "win") {
        state.wins += 1;
        const wk = weekKey(d);
        const paid = state.paidByWeek[wk] || 0;
        if (paid < WEEKLY_PAID_WINS) { coins = WIN_COINS; state.paidByWeek[wk] = paid + 1; state.coins += coins; }
        else capped = true;
      }
      const entry = { d: d, type: res, msgs: msgs, score: scoreFor(r), coins: coins };
      if (capped) entry.capped = true;
      pushLog(state, entry);
      results.push(entry);
    }
    state.lastSettled = yesterday;
    const keep = Object.keys(state.paidByWeek).sort().slice(-8);
    const trimmed = {};
    keep.forEach((k) => { trimmed[k] = state.paidByWeek[k]; });
    state.paidByWeek = trimmed;
    return results;
  }

  function paidThisWeek(state, today) { return state.paidByWeek[weekKey(today)] || 0; }
  function winsThisWeek(state, today) {
    const wk = weekKey(today);
    return state.log.filter((e) => e.type === "win" && weekKey(e.d) === wk).length;
  }

  // Exchange coins for AQUA points (the My Earth currency). Mutates both states.
  function convert(state, aqua, today) {
    if (state.coins < COINS_PER_BLOCK) return { ok: false, message: "You need " + (COINS_PER_BLOCK - state.coins) + " more coins." };
    state.coins -= COINS_PER_BLOCK;
    aqua.points += POINTS_PER_BLOCK;
    aqua.earned += POINTS_PER_BLOCK;
    pushLog(state, { d: today, type: "convert", coins: -COINS_PER_BLOCK, points: POINTS_PER_BLOCK });
    return { ok: true, message: COINS_PER_BLOCK + " coins became " + POINTS_PER_BLOCK + " AQUA points." };
  }

  async function load() {
    const r = await chrome.storage.sync.get({ [KEY]: null });
    return Object.assign(defaultState(), r[KEY] || {});
  }
  async function save(state) { await chrome.storage.sync.set({ [KEY]: state }); }
  async function reset() { await chrome.storage.sync.remove(KEY); }

  root.Competition = {
    KEY, PLATFORMS, BUDGET_ML, WIN_RATIO, LOSE_RATIO, WIN_COINS, WEEKLY_PAID_WINS,
    COINS_PER_BLOCK, POINTS_PER_BLOCK,
    defaultState, addDays, weekKey, usedMl, ratio, judge, scoreFor, live, total,
    settle, paidThisWeek, winsThisWeek, convert, load, save, reset,
  };
})(globalThis);
