// Project AQUA game logic (V1.0, local only). No network, no message text.
(function (root) {
  "use strict";

  const KEY = "aqua_state";
  const SLOT_COUNT = 12;
  const VISIT_POINTS = 5;
  const LEARN_POINTS = 5;

  const STAGES = [
    { n: 1, name: "Awakening", at: 0, text: "The first plants appear on your planet." },
    { n: 2, name: "Growing", at: 50, text: "Forests and lakes spread across the land." },
    { n: 3, name: "Thriving", at: 150, text: "Animals and richer nature arrive." },
    { n: 4, name: "Paradise", at: 300, text: "Special nature areas are unlocked." },
  ];

  const ITEMS = {
    forest: { label: "Forest", cost: 10, stage: 1, icon: "\uD83C\uDF32" },
    lake: { label: "Lake", cost: 20, stage: 1, icon: "\uD83D\uDCA7" },
    waterfall: { label: "Waterfall", cost: 40, stage: 2, icon: "\uD83C\uDFDE\uFE0F" },
    creatures: { label: "Creatures", cost: 15, stage: 3, icon: "\uD83E\uDD8C" },
  };

  // Facts come from OpenAI, "Inference Water and Energy Use" (Dec 9, 2026). Company estimates, not measurements of you.
  const SOURCE = "OpenAI, Inference Water and Energy Use (Dec 2026)";
  const FACTS = [
    { text: "A typical (median) ChatGPT or Codex query used about 0.002 mL of cooling water at the data center, roughly the size of a sesame seed.", source: SOURCE },
    { text: "The average query uses far more onsite water, about 0.97 mL, because some people run long, heavy tasks.", source: SOURCE },
    { text: "Making the electricity for a query also uses water at power plants. For a typical query the paper estimates about 0.55 to 0.91 mL, much more than the cooling water.", source: SOURCE },
    { text: "Closed-loop cooling recirculates water and uses almost none day to day, but it can use more electricity, which can raise water use at power plants. The best choice depends on how short of water a place is.", source: SOURCE },
    { text: "Hydropower counts water evaporating from reservoirs as water use, so much of the indirect figure comes from hydro. Experts disagree on how to count it, so the true value is probably between the two reported numbers.", source: SOURCE },
    { text: "From March to July 2026, OpenAI reports that average energy per query fell 27% and onsite water fell 49%.", source: SOURCE },
    { text: "These are company estimates covering about 27% of OpenAI's inference capacity in a single month. An outside reviewer checked the method but not the data.", source: SOURCE },
  ];

  function defaultState() {
    return { points: 0, earned: 0, placed: {}, lastVisit: null, lastLearn: null };
  }

  function stageFor(earned) {
    let st = STAGES[0];
    STAGES.forEach((s) => { if (earned >= s.at) st = s; });
    return st;
  }

  function nextStage(earned) {
    return STAGES.find((s) => s.at > earned) || null;
  }

  function factFor(dateKey) {
    const p = dateKey.split("-").map(Number);
    const day = Math.floor(Date.UTC(p[0], p[1] - 1, p[2]) / 86400000);
    return FACTS[day % FACTS.length];
  }

  function claimVisit(state, today) {
    if (state.lastVisit === today) return 0;
    state.lastVisit = today;
    state.points += VISIT_POINTS;
    state.earned += VISIT_POINTS;
    return VISIT_POINTS;
  }

  function claimLearn(state, today) {
    if (state.lastLearn === today) return 0;
    state.lastLearn = today;
    state.points += LEARN_POINTS;
    state.earned += LEARN_POINTS;
    return LEARN_POINTS;
  }

  function canPlace(state, slot, type) {
    const it = ITEMS[type];
    if (!it) return { ok: false, reason: "Unknown item." };
    if (!Number.isInteger(slot) || slot < 0 || slot >= SLOT_COUNT) return { ok: false, reason: "Choose a plot first." };
    if (state.placed[slot]) return { ok: false, reason: "That plot is already used." };
    if (stageFor(state.earned).n < it.stage) return { ok: false, reason: it.label + " unlocks at Stage " + it.stage + "." };
    if (state.points < it.cost) return { ok: false, reason: "You need " + (it.cost - state.points) + " more points." };
    return { ok: true };
  }

  function place(state, slot, type) {
    const c = canPlace(state, slot, type);
    if (!c.ok) return { ok: false, message: c.reason };
    state.points -= ITEMS[type].cost;
    state.placed[slot] = type;
    return { ok: true, message: ITEMS[type].label + " placed." };
  }

  function removeAt(state, slot) {
    const type = state.placed[slot];
    if (!type) return { ok: false, message: "Nothing to remove." };
    state.points += ITEMS[type].cost; // full refund: points only come from learning and visiting
    delete state.placed[slot];
    return { ok: true, message: ITEMS[type].label + " removed. Points returned." };
  }

  async function load() {
    const r = await chrome.storage.sync.get({ [KEY]: null });
    return Object.assign(defaultState(), r[KEY] || {});
  }

  async function save(state) {
    await chrome.storage.sync.set({ [KEY]: state });
  }

  async function reset() {
    await chrome.storage.sync.remove(KEY);
  }

  root.Aqua = {
    KEY, SLOT_COUNT, STAGES, ITEMS, FACTS,
    defaultState, stageFor, nextStage, factFor,
    claimVisit, claimLearn, canPlace, place, removeAt,
    load, save, reset,
  };
})(globalThis);
