// Counts the messages you send on supported chatbots (never the text of them)
// and shows a small dismissible badge with today's estimated water range.
(function () {
  "use strict";
  const WM = globalThis.WaterMeter;
  if (!WM || !globalThis.chrome || !chrome.storage) return;

  // Where each chatbot marks the messages YOU send. If a site changes its page,
  // update its selector here. To add a chatbot: add an entry here, add its address
  // to "matches" in manifest.json, and add a label in SITE_LABELS (estimate.js).
  const SITES = [
    {
      id: "chatgpt",
      hosts: ["chatgpt.com", "chat.openai.com"],
      selector: '[data-message-author-role="user"]',
      stableId: (el) => {
        const own = el.getAttribute("data-message-id");
        if (own) return own;
        const parent = el.closest("[data-message-id]");
        return parent ? parent.getAttribute("data-message-id") : null;
      },
    },
    // Claude keeps only the messages near the screen in the page (scrolling re-creates old ones),
    // so counting from the page would over-count. It counts when you press send instead.
    { id: "claude", hosts: ["claude.ai"], selector: '[data-testid="user-message"]', pageCounting: false },
    { id: "gemini", hosts: ["gemini.google.com"], selector: "user-query" },
  ];

  const site = SITES.find((s) => s.hosts.indexOf(location.hostname) !== -1);
  if (!site) return;

  console.info("[AI Water Meter] running on " + site.id);

  const seenIds = new Set();
  const seenNodes = new WeakSet();
  let lastUrl = location.href;
  let settleUntil = Date.now() + 3000; // ignore history that loads with the page
  let timer = null;
  let host = null;
  let labelEl = null;
  let lastDomCount = 0; // when the page-reading method last counted something

  // True the first time this message is seen. Sites without a message ID are tracked by page element.
  function markIfNew(el) {
    if (site.stableId) {
      const id = site.stableId(el);
      if (!id || seenIds.has(id)) return false;
      seenIds.add(id);
      return true;
    }
    if (seenNodes.has(el)) return false;
    seenNodes.add(el);
    return true;
  }

  async function scan() {
    if (site.pageCounting === false) return;
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      settleUntil = Date.now() + 2500; // switched chats: old messages are not new queries
    }
    const settling = Date.now() < settleUntil;
    let fresh = 0;
    document.querySelectorAll(site.selector).forEach((el) => {
      if (markIfNew(el)) fresh++;
    });
    // More than two new messages at once means a chat history loaded, not new queries.
    if (settling || fresh === 0 || fresh > 2) return;
    lastDomCount = Date.now();
    await record(fresh, "page");
  }

  async function record(n, how) {
    try {
      await WM.addQueries(n, site.id);
      console.info("[AI Water Meter] counted " + n + " message(s) via " + how);
    } catch (e) {
      console.warn("[AI Water Meter] could not save the count:", e);
    }
  }

  // Backup method: notice the moment you press send. It only counts when the
  // page-reading method above has NOT counted the same message, so nothing is counted twice.
  function inputHasText(target) {
    const box = target && target.closest && target.closest('textarea, [contenteditable="true"], [role="textbox"]');
    if (!box) return false;
    const text = "value" in box ? box.value : box.textContent;
    return !!(text && text.trim());
  }

  function onSend() {
    console.info("[AI Water Meter] send detected");
    const t = Date.now();
    setTimeout(() => {
      if (lastDomCount < t) {
        lastDomCount = Date.now();
        record(1, "send action");
      }
    }, 2500);
  }

  document.addEventListener("keydown", (e) => {
    // Ignore Shift+Enter (new line) and Enter that only confirms Japanese/Chinese/Korean input.
    if (e.key !== "Enter" || e.shiftKey || e.isComposing || e.keyCode === 229) return;
    if (inputHasText(e.target)) onSend();
  }, true);

  document.addEventListener("click", (e) => {
    const b = e.target && e.target.closest && e.target.closest("button");
    if (!b) return;
    const label = b.getAttribute("aria-label") || "";
    const testId = b.getAttribute("data-testid") || "";
    if (/send/i.test(testId) || /send (message|prompt)|^send$|\u9001\u4fe1/i.test(label)) onSend();
  }, true);

  // Lets the toolbar popup check that this page is connected.
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg && msg.type === "wm-status") {
      sendResponse({ site: site.id, seen: document.querySelectorAll(site.selector).length, pageCounting: site.pageCounting !== false });
    }
  });

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(scan, 400);
  }

  function buildBadge() {
    host = document.createElement("div");
    host.id = "ai-water-meter-badge";
    const root = host.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent =
      ".pill{position:fixed;right:16px;bottom:84px;z-index:2147483000;display:flex;align-items:center;gap:6px;" +
      "padding:6px 6px 6px 12px;border-radius:999px;background:#0e4a63;color:#eaf6f5;" +
      "font:12px/1.2 system-ui,-apple-system,'Segoe UI',sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.25)}" +
      "button{all:unset;cursor:pointer;width:20px;height:20px;text-align:center;line-height:20px;border-radius:50%}" +
      "button:hover{background:rgba(255,255,255,.18)}button:focus-visible{outline:2px solid #8fd0e6}";
    const pill = document.createElement("div");
    pill.className = "pill";
    labelEl = document.createElement("span");
    labelEl.textContent = "\uD83D\uDCA7 Water Meter on";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("aria-label", "Hide water badge");
    btn.textContent = "\u00d7";
    btn.addEventListener("click", async () => {
      const prefs = await WM.loadPrefs();
      prefs.showBadge = false;
      await WM.savePrefs(prefs);
    });
    pill.appendChild(labelEl);
    pill.appendChild(btn);
    root.appendChild(style);
    root.appendChild(pill);
  }

  async function refresh() {
    let prefs = { includeIndirect: true, showBadge: true };
    try { prefs = await WM.loadPrefs(); } catch (err) { console.warn("[AI Water Meter] could not read settings:", err); }
    if (!prefs.showBadge) {
      if (host) { host.remove(); host = null; labelEl = null; }
      return;
    }
    try {
      if (!host) buildBadge();
      if (!host.isConnected) document.documentElement.appendChild(host);
    } catch (err) {
      console.warn("[AI Water Meter] could not show the badge:", err);
      return;
    }
    try {
      const counts = await WM.loadCounts();
      const n = counts[WM.dateKey()] || 0;
      const e = WM.estimateMl(n, prefs.includeIndirect);
      labelEl.textContent = n === 0
        ? "\uD83D\uDCA7 No messages counted today"
        : "\uD83D\uDCA7 " + WM.formatRange(e.low, e.high) + " today";
    } catch (err) {
      labelEl.textContent = "\uD83D\uDCA7 Water Meter on (could not read counts)";
      console.warn("[AI Water Meter] could not read counts:", err);
    }
  }

  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  chrome.storage.onChanged.addListener(refresh);
  setTimeout(scan, 1500);
  refresh();
})();
