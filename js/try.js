/* Three small things to use on the project pages. No network calls and no model calls:
   the data is copied from public repositories, and each source is named beside its data. */
(() => {
const build = (el, name, html) => {
  el.innerHTML = `<div class="try try-${name}">${html}<p class="try-live" role="status"></p></div>`;
  const root = el.firstElementChild, $ = s => root.querySelector(s);
  return { root, $, say: text => { $(".try-live").textContent = text; } };
};
const out = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;

/* ---------- TraceIntel ----------
   github.com/eshitakundu/TraceIntel at 8daccfb. Verdicts and reasons: evals/results/guard-anvil.json, and
   frontend/e2e/fixtures/presign-mismatch.json for the 50 USDC case. Request details: scripts/verify_guard_anvil.py.
   The run keeps a reason only when the guard refuses, so the signed case has none. */
const TI = "https://github.com/eshitakundu/TraceIntel/blob/8daccfb0c185c335fe3721dc1575b2727a2c521e/";
const RUN = "Recorded on a private copy of Ethereum, so no real money moved. " + out(TI + "evals/results/guard-anvil.json", "See the recorded run");
const CASES = [
  { title: "Swap 1 WETH for DAI",
    rows: [["You give", "1 WETH", "Ether, the main coin on Ethereum, held as a token"],
      ["You get", "DAI, at least 99% of the quote", "A coin meant to stay at one dollar"],
      ["Through", "Uniswap, in the pool with a 1% fee", "A public exchange. A pool is the pot of coins it trades from"]],
    verdict: "block", reason: "Simulated now, you give about $1,517.31 and get about $44.38 back, by Chainlink prices.",
    plain: "The quote came from a pool with almost nothing in it, so 99% of it only looked fair. TraceIntel tried the trade out first and compared both sides at outside prices, from a source called Chainlink.",
    bars: [["You give", 1517.31], ["You get", 44.38]], source: RUN },
  { title: "Swap 1 WETH for USDC",
    rows: [["You give", "1 WETH", "Ether, held as a token"],
      ["You get", "USDC, at least 99% of the quote", "Another coin meant to stay at one dollar"],
      ["Through", "Uniswap, in the pool with a 0.05% fee", "The same exchange, a different pot of coins"]],
    verdict: "allow", plain: "It reads almost the same as a swap that loses nearly everything. The difference is the pool: this one gave a fair quote, so a 99% minimum does protect you.",
    source: RUN + ". It keeps a reason only when it refuses, so there is none here." },
  { title: "Swap 1 WETH for USDC",
    rows: [["You give", "1 WETH", "Ether, held as a token"],
      ["You get", "USDC, at least 0", "The smallest amount you would accept"],
      ["Through", "Uniswap, in the pool with a 0.05% fee", "A public exchange and one of its pots of coins"]],
    verdict: "warn", reason: "This swap accepts any amount in return, even nothing. A minimum protects you from a bad price or a manipulated pool.",
    plain: "The price might be fine. But if it moves before the trade goes through, nothing stops you getting far less.", source: RUN },
  { title: "Send 50 USDC",
    rows: [["You asked for", "50 USDC to 0x1111…1111", "USDC is a coin meant to stay at one dollar"],
      ["The agent made", "50 USDC to 0x0000…beef", "The 0x codes are account addresses"]],
    verdict: "block", reason: "Your request names 0x1111…1111, but this payload sends assets to 0x0000…beef.",
    plain: "The coin and the amount are right. The address isn’t the one you gave, so the money would go to someone else.",
    source: "The recorded answer to an example on TraceIntel’s check page. " + out(TI + "frontend/e2e/fixtures/presign-mismatch.json", "See the full answer") },
  { title: "Let an account spend your WETH",
    rows: [["Who", "0x0000…dead", "An account address on Ethereum"],
      ["What", "Your WETH", "Ether, held as a token"],
      ["How much", "No limit", "It stays allowed until you take it back"]],
    verdict: "block", reason: "Spender 0x0000…dead is a private-key account, not a contract: whoever holds the key could move the tokens at any time.",
    plain: "Apps normally ask through a contract, which is code that follows fixed rules. This is an ordinary account instead. The test used a well-known address that nobody controls. With a real one, its owner could take everything.", source: RUN },
];
const VERDICT = {
  allow: ["Allowed", "TraceIntel allowed it.", "M5 13l5 5L20 7"],
  warn: ["Warned", "TraceIntel warned, and didn’t sign.", "M12 4v10M12 19v.5"],
  block: ["Blocked", "TraceIntel blocked it.", "M6 6l12 12M18 6L6 18"],
};
const money = n => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2 });

function traceintel(el) {
  const { $, say } = build(el, "sign", `
    <h3>Would you sign this?</h3>
    <p class="try-intro">An AI agent is about to spend money from your wallet and needs a signature. Choose, then see what TraceIntel did.</p>
    <div class="try-cols"><div class="try-stack"></div><div class="try-side"></div></div>`);
  let at = 0;
  const show = focus => {
    const c = CASES[at];
    $(".try-stack").dataset.left = Math.min(2, CASES.length - 1 - at);
    $(".try-stack").innerHTML = `<div class="try-sheet"><h4 tabindex="-1">${c.title}</h4>
      <dl>${c.rows.map(([k, v, hint]) => `<div><dt>${k}</dt><dd>${v}<small>${hint}</small></dd></div>`).join("")}</dl>
      <div class="try-foot"><span>Signature</span></div></div>`;
    $(".try-side").innerHTML = `<div class="try-ask"><p>Request ${at + 1} of ${CASES.length}. A signed payment can’t be undone.</p>
      <div class="try-pair"><button type="button" data-do="signed">Sign</button><button type="button" data-do="refused">Refuse</button></div></div>`;
    $(".try-side").querySelectorAll("button").forEach(b => { b.onclick = () => decide(b.dataset.do); });
    if (focus) $("h4").focus();
  };
  const decide = did => {
    const c = CASES[at], [word, line, icon] = VERDICT[c.verdict], last = at === CASES.length - 1;
    $(".try-foot").insertAdjacentHTML("beforeend", `<div class="try-band ${c.verdict}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg><b>${word}</b></div>`);
    $(".try-side").innerHTML = `<div class="try-result"><p class="try-said">You ${did}. ${line}</p>
      ${c.bars ? `<div class="try-scale">${c.bars.map(([k, n]) => `<p><span>${k}</span><b>${money(n)}</b><i style="--w:${n / c.bars[0][1]}"></i></p>`).join("")}</div>` : ""}
      ${c.reason ? `<p class="try-reason"><span>Its reason</span>${c.reason.replace(/0x\w+…\w+/g, "<b>$&</b>")}</p>` : ""}
      <p>${c.plain}</p><button type="button">${last ? "Start again" : "Next request"}</button><p class="try-src">${c.source}</p></div>`;
    const next = $(".try-side button");
    next.onclick = e => { if (e.detail > 1) return; at = last ? 0 : at + 1; say(""); show(true); };
    next.focus({ preventScroll: true });
    say(`You ${did}. ${line} ${c.reason || ""} ${c.plain}`);
  };
  show();
}

/* ---------- GAIA ----------
   github.com/amd/gaia at a728563, the merge of PR 8535. Tools: src/gaia/eval/mcp_fixture.py (3 servers x 5 tools), plus the
   agent's own tools on the web profile. Rule: ToolLoader.select and .rank in src/gaia/agents/base/tool_loader.py, and the
   tool-name match in requested_tools. Matching: lexical_embedder, the benchmark's stand-in for an embedding model.
   Left out: instruction_part, which ignores text handed over to translate or reword. */
const SERVERS = {
  repos: [
    ["create_issue", "Open a new issue in a repository with a title, body and labels."],
    ["list_pull_requests", "List pull requests in a repository, filtered by state and base branch."],
    ["get_file_contents", "Read a file from a repository at a branch, tag or commit."],
    ["create_branch", "Create a branch in a repository from an existing branch."],
    ["search_code", "Search code across repositories with a query string."]],
  chat: [
    ["post_message", "Post a message to a channel, optionally in a thread."],
    ["list_channels", "List the channels the workspace has, with member counts."],
    ["get_channel_history", "Read recent messages from a channel, newest first."],
    ["add_reaction", "Add an emoji reaction to a message."],
    ["search_messages", "Search messages across channels the user can read."]],
  files: [
    ["read_text_file", "Read a text file from an allowed directory, optionally only its head or tail."],
    ["write_file", "Create a file or overwrite it with new content."],
    ["list_directory", "List the files and subdirectories in a directory."],
    ["move_file", "Move or rename a file or directory."],
    ["search_files", "Find files whose names match a pattern under a directory, recursively."]],
};
const OWN = [
  "run_shell_command: Run a shell command. Leave timeout unset — it defaults by class: 900s tests, 1800s builds/installs, 300s git/network, 600s scripts, 30s the rest.",
  "wait_for_condition: Wait until a shell command succeeds instead of sleeping and re-checking: give it a command that exits 0 once the thing is ready, and it polls every 5s, giving up at 120s by default, 600s at most.",
  "get_shell_state: Read the shell session's state: its current working directory.",
  "reset_shell_session: Return the shell session to the directory it started in.",
  "check_cli_setup: Check whether a skill's CLI is installed and signed in.",
  "install_cli: Install a skill's CLI using this machine's package manager.",
  "sign_in_cli: Sign a CLI in to the user's account through their browser.",
  "remember: Store a fact, preference, or learning in persistent memory.",
  "recall: Search or browse memory — a search engine and a filtered list in one.",
  "update_memory: Update an existing memory entry by ID. Only non-empty fields change. reminded_at is maintained for you — do not set it after mentioning an item.",
  "forget: Remove one memory: its ID from recall, or the user's words for it (e.g. 'allergic to shellfish'). Words erase only the one memory they clearly match; otherwise nothing is erased and the matching IDs come back. To erase all memory, use forget_everything.",
  "forget_everything: Erase all of memory in one call: every fact, preference and reminder, sensitive ones included, and stored past conversations. Use for 'forget everything about me' or 'delete all my data'; for one topic use forget. Cannot be undone.",
  "search_past_conversations: Search past conversations. Use query for keywords, days for time range, time_from/time_to for ISO 8601 boundaries, or combinations.",
  "fetch_page: Fetch a web page and extract its content.",
  "search_web: Search the web and return results with titles, URLs, and snippets.",
  "download_file: Download a file from a URL to the local filesystem.",
  "set_loop_state: Signal the autonomous loop what to do next.",
  "request_user_input: Ask the user a question and wait for their response.",
  "analyze_image: Analyze an image with a chosen broad visual focus.",
  "answer_question_about_image: Answer a specific question about an image.",
  "open_url: Open a public URL in the system's default web browser.",
  "fetch_webpage: Fetch the content of a webpage and optionally extract readable text.",
  "get_system_info: Get information about the current system (OS, CPU, memory, disk).",
  "read_clipboard: Read the current text content of the system clipboard.",
  "write_clipboard: Write text to the system clipboard.",
  "notify_desktop: Send a desktop notification to the user.",
  "list_windows: List all open windows on the desktop with their titles and process names.",
  "dictate_document: Read a document aloud into one audio file the user can play.",
  "text_to_speech: Turn text into one audio file with an installed local TTS model.",
  "read_tool_output: Read parts of a condensed tool result, verbatim, without rerunning the tool."];
const NAMES = { repos: "Code repository", chat: "Team chat", files: "Files" };
// cl100k_base counts from the benchmark's own functions. The list has only these states, so no tokeniser is needed here.
const EVERY = 1681, MENU = 229, JUMPED = 1800;
const THRESHOLD = 0.40, MARGIN = 0.03, FLOOR = 0.20, HITS = 5, MAX_SEARCH = 500, DIM = 512;
const STOP = new Set("a an and are as at be by can do for from i in is it me my of on or our that the this to was what when which with".split(" "));

// First four bytes of SHA-256, which the benchmark uses to give each word a slot. Written out because crypto.subtle needs https.
const K = [], H = [];
for (let n = 2; K.length < 64; n++) {
  let prime = true;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) prime = false;
  if (!prime) continue;
  if (H.length < 8) H.push((Math.sqrt(n) % 1) * 2 ** 32 | 0);
  K.push((Math.cbrt(n) % 1) * 2 ** 32 | 0);
}
const rot = (x, n) => x >>> n | x << 32 - n;
function sha(word) { // words are a-z and 0-9 only, so one character is one byte
  const len = word.length, w = new Uint32Array((len + 8 >> 6) + 1 << 4);
  for (let i = 0; i < len; i++) w[i >> 2] |= word.charCodeAt(i) << 24 - i % 4 * 8;
  w[len >> 2] |= 0x80 << 24 - len % 4 * 8;
  w[w.length - 1] = len * 8;
  let h = H;
  for (let b = 0; b < w.length; b += 16) {
    const m = [...w.subarray(b, b + 16)];
    let [a, c, d, e, f, g, i, j] = h;
    for (let t = 0; t < 64; t++) {
      if (t > 15) {
        const x = m[t - 15], y = m[t - 2];
        m[t] = m[t - 16] + (rot(x, 7) ^ rot(x, 18) ^ x >>> 3) + m[t - 7] + (rot(y, 17) ^ rot(y, 19) ^ y >>> 10) | 0;
      }
      const t1 = j + (rot(f, 6) ^ rot(f, 11) ^ rot(f, 25)) + (f & g ^ ~f & i) + K[t] + m[t] | 0;
      const t2 = (rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + (a & c ^ a & d ^ c & d) | 0;
      j = i; i = g; g = f; f = e + t1 | 0; e = d; d = c; c = a; a = t1 + t2 | 0;
    }
    h = [a, c, d, e, f, g, i, j].map((v, k) => v + h[k] | 0);
  }
  return h[0] >>> 0;
}
const f32 = Math.fround; // the benchmark works in 32-bit floats, which matters right at a limit
function embed(text) {
  const vec = new Float32Array(DIM);
  for (const word of text.toLowerCase().replaceAll("_", " ").match(/[a-z0-9]+/g) || []) if (!STOP.has(word)) vec[sha(word) % DIM]++;
  const norm = f32(Math.sqrt(vec.reduce((s, v) => s + v * v, 0)));
  return norm ? vec.map(v => v / norm) : vec;
}
const dot = (a, b) => a.reduce((s, v, i) => f32(s + f32(v * b[i])), 0);
const TOOLS = [
  ...OWN.map(doc => ({ name: doc.split(":")[0], own: true, vec: embed(doc) })),
  { name: "search_tools", own: true, vec: embed("search_tools: Call before saying you can't do something: finds any tool or skill.") },
  ...Object.entries(SERVERS).flatMap(([server, tools]) => tools.map(([tool, text]) =>
    ({ name: `mcp_${server}_${tool}`, tool, vec: embed(`mcp_${server}_${tool}: [MCP:${server}] ${text}`) }))),
];
const scored = query => { const q = embed(query); return TOOLS.map(t => ({ ...t, score: dot(q, t.vec) })); };
const top = list => list.reduce((a, b) => b.score > a.score ? b : a);
// A new chat starts with the 15 connector tools left out. One clear match loads all of them.
function select(query) {
  const written = query.toLowerCase().match(/\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b/g) || [];
  const named = TOOLS.find(t => !t.own && written.includes(t.name));
  if (named) return { jump: "requested", tool: named.tool };
  const all = scored(query), outside = top(all.filter(t => !t.own)), inside = top(all.filter(t => t.own));
  return outside.score >= THRESHOLD && outside.score >= inside.score + MARGIN ? { jump: "retrieval", tool: outside.tool } : { jump: null };
}
function search(query) {
  return scored(query.trim().split(/\s+/).join(" ").slice(0, MAX_SEARCH)).filter(t => t.name !== "search_tools")
    .sort((a, b) => b.score - a.score || (a.name < b.name ? -1 : 1)).slice(0, HITS).filter(t => t.score >= FLOOR);
}
const ASKS = ["Hi! What can you help me with today?", "Post a message in the team channel saying the deploy is done", "Move the file draft.md to the archive folder"];
const and = names => names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names.at(-1) : names[0];

function gaia(el) {
  const { root, $, say } = build(el, "load", `
    <h3>Ask for something and see what loads</h3>
    <p class="try-intro">This agent is connected to 15 extra tools. Every description it loads is text the model has to read before it can answer, counted in tokens, which are pieces of words.</p>
    <form><label for="try-ask">Your request</label><div class="try-field"><input id="try-ask" maxlength="500" autocomplete="off" enterkeyhint="send"><button>Send</button></div></form>
    <div class="try-picks">${ASKS.map(a => `<button type="button">${a}</button>`).join("")}</div>
    <div class="try-load-top"><div><p class="try-said"></p><button type="button" class="try-more">Let the model search</button></div>
      <div class="try-scale"><p><span>Before: load everything</span><b>1,681 tokens</b><i style="--w:${EVERY / JUMPED}"></i></p>
        <p><span>With the change</span><b class="try-now"></b><i class="try-bar"></i></p><p class="try-diff"></p></div></div>
    <div class="try-wall">${Object.entries(SERVERS).map(([s, tools]) => `<section><h4>${NAMES[s]}</h4><ul>${tools.map(([t, d]) =>
      `<li data-tool="${t}"><b>${t}</b><em></em><p>${d}</p></li>`).join("")}</ul></section>`).join("")}</div>
    <p class="try-src"><strong>What was measured:</strong> 1,681 tokens down to 229, by the script in ${out("https://github.com/amd/gaia/pull/8535", "the pull request")}, with these 15 test tools and the first request above. No live model was used.
      <strong>What this is:</strong> the same loading rule and word matching, rewritten to run on this page. The 1,800 is that script’s count once every tool is loaded, search tool included. The real agent matches by meaning, so it can choose differently.</p>`);
  const input = $("input"), more = $(".try-more"), cells = [...root.querySelectorAll("li")];
  cells.forEach((c, i) => c.style.setProperty("--i", i));
  let asked = "";
  const paint = (loaded, line, found = []) => {
    const cost = loaded ? JUMPED : MENU;
    $(".try-said").textContent = line;
    $(".try-now").textContent = cost.toLocaleString("en-US") + " tokens";
    $(".try-bar").style.setProperty("--w", cost / JUMPED);
    $(".try-diff").textContent = loaded ? `${JUMPED - EVERY} more than before, for the search tool. You pay this only once a tool is needed.`
      : `${(EVERY - MENU).toLocaleString("en-US")} fewer, until a tool is needed.`;
    cells.forEach(c => {
      const hit = found.includes(c.dataset.tool);
      c.classList.toggle("on", loaded);
      c.classList.toggle("hit", hit);
      c.querySelector("em").textContent = hit ? "Match" : loaded ? "Loaded" : "Name only";
    });
  };
  const ask = text => {
    asked = text;
    const r = select(text);
    paint(!!r.jump, r.jump ? `${r.tool} is a clear match, so all 15 tools load before the model answers.`
      : "No clear match, so the model gets 15 names and a way to search them.", r.jump ? [r.tool] : []);
    more.hidden = !!r.jump || text === ASKS[0]; // a greeting gives the model nothing to search for
    root.querySelectorAll(".try-picks button").forEach(b => b.setAttribute("aria-pressed", b.textContent === text));
  };
  const tell = () => say(`${$(".try-said").textContent} ${$(".try-now").textContent}, against 1,681 before.`);
  $("form").onsubmit = e => { e.preventDefault(); if (input.value.trim()) { ask(input.value); tell(); } else input.focus(); };
  root.querySelectorAll(".try-picks button").forEach(b => { b.onclick = () => { input.value = b.textContent; ask(b.textContent); tell(); }; });
  more.onclick = () => {
    const found = search(asked), extra = found.filter(t => !t.own).map(t => t.tool), names = found.length && and(found.map(t => t.tool || t.name));
    if (extra.length) paint(true, `The search found ${names}, so all 15 tools load for the next step.`, extra);
    else $(".try-said").textContent = found.length ? `The search found only tools the agent already had: ${names}.` : "The search found nothing, so the model says it can’t do this.";
    more.hidden = true;
    input.focus({ preventScroll: true });
    tell();
  };
  input.value = ASKS[0];
  ask(ASKS[0]);
}

/* ---------- DevPulse ----------
   Rule: src/devpulse/validator.py in github.com/eshitakundu/DevPulse at 8c6d922. Only the quote can be edited here, so the checks on
   the citation, the comment and the point can't change. Point and quote: the saved Bun report on devpulse.eshita.dev. */
const COMMENT = "do top level awaits and it allowed us to delete a lot of hacky code"; // part of news.ycombinator.com/item?id=37443212
const POINT = "Bun supports top-level awaits, letting teams delete hacky workaround code.";
const QUOTES = [
  ["As published", "it allowed us to delete a lot of hacky code"],
  ["Nearly right", "it allowed us to delete lots of hacky code"],
  ["Messy but real", "IT ALLOWED US   to delete, a lot of hacky code!"],
  ["Too short", "hacky code"],
];
const normalise = text => text.toLowerCase().replaceAll("’", "'").replaceAll("“", '"').replaceAll("”", '"')
  .replace(/[^\p{L}\p{N}_'" ]+/gu, " ").replace(/\s+/g, " ").trim();
const wordsIn = text => text.trim().split(/\s+/).filter(Boolean);
function check(quote, comment) {
  if (wordsIn(quote).length < 4) return "quote shorter than 4 words";
  return normalise(comment).includes(normalise(quote)) ? null : "quote not found in the cited comment";
}
// Not part of the rule: finds where a failed quote stops matching, so the page can point at the word.
function matchedTo(quote, comment) {
  const q = wordsIn(normalise(quote)), c = wordsIn(normalise(comment));
  let best = { length: 0, start: 0 };
  c.forEach((_, start) => { let n = 0; while (n < q.length && q[n] === c[start + n]) n++; if (n > best.length) best = { length: n, start }; });
  return { ...best, said: q[best.length], real: c[best.start + best.length], text: c.slice(best.start, best.start + best.length).join(" ") };
}

function devpulse(el) {
  const { root, $, say } = build(el, "quote", `
    <h3>Try to slip a wrong quote past DevPulse</h3>
    <p class="try-intro">A model read this Hacker News comment about Bun, a JavaScript tool, and wrote a point about it. DevPulse keeps the point only if its quote is in the comment.</p>
    <div class="try-cols"><figure><blockquote>…<span></span><mark></mark><span></span>…</blockquote>
        <figcaption>Part of ${out("https://news.ycombinator.com/item?id=37443212", "a comment by evnix")}, September 2023</figcaption>
        <div class="try-picks" role="group" aria-label="Quotes to try">${QUOTES.map(([n]) => `<button type="button">${n}</button>`).join("")}</div></figure>
      <div><div class="try-point"><p class="try-state"></p><h4>${POINT}</h4>
        <label for="try-q">The model’s quote. Edit it.</label><textarea id="try-q" rows="2" maxlength="300" spellcheck="false" aria-describedby="try-why"></textarea>
        <p class="try-why" id="try-why"></p></div></div></div>
    <p class="try-src">This is DevPulse’s own ${out("https://github.com/eshitakundu/DevPulse/blob/8c6d92297fa4906ca824b5ece01688ad978e2db1/src/devpulse/validator.py", "matching rule")}, rewritten for this page. Capitals, spacing and most punctuation don’t count; the words and their order do. It checks the part of the comment shown here. It can’t tell whether the point is a good summary.</p>`);
  const area = $("textarea"), picks = [...root.querySelectorAll(".try-picks button")], [before, after] = root.querySelectorAll("blockquote span");
  let timer;
  const run = wait => {
    const quote = area.value, reason = check(quote, COMMENT), m = matchedTo(quote, COMMENT);
    const text = reason ? m.text : normalise(quote), from = text ? COMMENT.indexOf(text) : 0;
    before.textContent = COMMENT.slice(0, from);
    $("mark").textContent = text;
    after.textContent = COMMENT.slice(from + text.length);
    $(".try-point").classList.toggle("out", !!reason);
    $(".try-state").textContent = reason ? "Thrown out" : "Kept in the report";
    $(".try-why").textContent = !reason ? normalise(quote) ? "Every word is in the comment, in the same order." : "There are no words here to check, and the rule lets that through."
      : reason.includes("shorter") ? "Quote shorter than 4 words. A couple of words could come from anywhere."
      : "Quote not found in the comment. " + (!m.length ? `The comment never says “${m.said || quote.trim()}”.`
        : m.real ? `It matches until the quote says “${m.said}” and the comment says “${m.real}”.` : "It carries on after the part shown here ends.");
    picks.forEach((b, i) => b.setAttribute("aria-pressed", QUOTES[i][1] === quote));
    clearTimeout(timer); // wait for a pause in typing, or a screen reader would hear every letter
    if (wait !== undefined) timer = setTimeout(() => say(`${$(".try-state").textContent}. ${$(".try-why").textContent}`), wait);
  };
  area.oninput = () => run(700);
  picks.forEach((b, i) => { b.onclick = () => { area.value = QUOTES[i][1]; run(0); }; });
  area.value = QUOTES[0][1];
  run();
}

window.TRY = { traceintel, gaia, devpulse, rules: { CASES, select, search, check, EVERY, MENU, JUMPED, COMMENT } };
})();
