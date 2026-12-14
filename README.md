# Project AQUA, V1.0 Living Planet prototype (AI Water Meter inside)

A Chrome/Edge extension that counts the messages you send on ChatGPT, Claude (claude.ai), and Gemini (gemini.google.com) and shows an
**estimated** range of the water used, based on OpenAI's published figures
("Inference Water and Energy Use," Dec 9, 2026; July 2026 data).

## Install (developer mode)
1. Unzip this folder.
2. Open chrome://extensions and turn on Developer mode.
3. Click "Load unpacked" and choose the unzipped folder.
4. Open chatgpt.com, claude.ai, or gemini.google.com and send a message. A small badge appears; click the toolbar icon for details.

## How the estimate works
- Per query, low end = median query, high end = average query (includes heavy tasks).
- Direct (onsite cooling) water: 0.002 mL median, 0.97 mL mean.
- Indirect (power plant) water, U.S. grid: 0.55 mL median (excluding hydropower), 11 mL mean.
- The "Include water used at power plants" setting adds or removes the indirect part.
- Edit the numbers in estimate.js if better data appears.

## Living Planet (V1.0)
Click the toolbar icon, then "Open my planet".
- **Points:** +5 for visiting each day and +5 for reading each day's fact. Points do NOT come from using AI, so using more AI never earns more.
- **Evolution:** Your planet is a rotating, lit globe (drawn in code, no images or downloads) with oceans, clouds, ice caps, and an atmosphere. It moves through four stages by lifetime points (0, 50, 150, 300): Awakening (dry and dusty), Growing, Thriving, Paradise (lush green with polar aurora). Drag it to spin; it pauses while you hover or design.
- **Design your area:** 12 plots. Forest (10 points), Lake (20), Waterfall (40, Stage 2), Creatures (15, Stage 3). Removing an item refunds its points.
- **Saved:** In browser sync storage next to your counts. No server, no accounts yet.
- **Not in V1.0:** the global planet, missions and quizzes (V1.1), accounts and cloud (V1.2, Supabase), world events and rankings (V1.3), and a full 3D engine. The Global planet panel is a placeholder, not a real score. A true 3D engine (Three.js) would have to be bundled inside the extension, since extensions cannot load scripts from the internet.
- It is a virtual game. Points do not plant real forests or save real water.

## If nothing is counted
1. Reload the extension on chrome://extensions, then reload the chatbot tab.
2. Open the chatbot, click the toolbar icon, and read the line under the title. It says whether the extension is running on this tab and how many of your messages it can see.
3. Press F12, open the Console tab, and look for lines starting with [AI Water Meter]. "running on ..." means the script loaded; "counted ..." appears each time a message is counted.
On Claude, messages are counted when you press send (Enter or the send button), because claude.ai unloads and reloads old messages as you scroll, which would cause over-counting if the page were read. On ChatGPT and Gemini, counting uses two methods: it reads your messages on the page, and it also notices when you press send (Enter or the send button). The second one fills in if the page layout is not what the first expects. Enter that only confirms Japanese/Chinese/Korean text input is ignored.

## Other chatbots
All chatbots use the same estimate. The figures come from OpenAI's measurements of ChatGPT; other providers publish different or no per-query numbers, so for Claude and Gemini the estimate is a stand-in. Google has published a separate Gemini figure (median 0.24 Wh and 0.26 mL of onsite water per text prompt, Elsworth et al., 2025); you could use it for a Gemini-specific estimate. The popup shows today's messages per chatbot.
To add another chatbot: add an entry to SITES in content.js, its address to "matches" in manifest.json, and a label to SITE_LABELS in estimate.js.

## Backup and sync
Counts and settings are kept in chrome.storage.sync, so your browser account (Chrome or Edge sync) backs them up and carries them to your other devices. There is no separate login and no server of ours. This only works if you are signed in to the browser with sync turned on; otherwise the data stays on this device and syncs once you sign in. Each device writes its own keys, so devices never overwrite each other. Daily detail is kept for 60 days; older days are folded into one running total to stay under the sync storage limit. "Reset counts" erases counts on all synced devices. Counts from v0.1 move into sync automatically.

## Privacy
Only daily message counts and two settings are stored. Message text is never read or saved. Nothing is sent to any server of ours; the only network traffic is your browser's own account sync.

## Known limits
- Written without access to the live chatbot pages, so the page selectors in content.js are best guesses and untested: ChatGPT [data-message-author-role="user"], Claude [data-testid="user-message"], Gemini <user-query>. If a site changes its page or the guess is wrong, update the selector in content.js.
- It cannot see message length, so it cannot tell a short question from a long coding task. That is why it shows a range.
- A new chat may occasionally be counted twice if the page re-labels the message.
- Figures are company estimates for U.S. sites; your actual footprint depends on which data center and grid served you.
