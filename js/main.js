// Browser behaviour for the home page. The content is already in the HTML
// (js/render.js at build time), so everything here is an enhancement.
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const still = matchMedia("(prefers-reduced-motion: reduce)");

// ---- Gameplay clip: plays only on screen, never for reduced motion, always pausable ----
const clip = $(".clip video"), pause = $("#pause"); let stopped = still.matches;
const label = () => { pause.textContent = clip.paused ? "Play clip" : "Pause clip"; };
pause.addEventListener("click", () => { stopped = !clip.paused; if (stopped) clip.pause(); else clip.play().catch(() => {}); });
clip.addEventListener("play", label); clip.addEventListener("pause", label); label();
new IntersectionObserver(([e]) => { if (e.isIntersecting && !stopped) clip.play().catch(() => {}); else clip.pause(); }, { threshold: 0.4 }).observe(clip);

// ---- Ask my AI agent ---------------------------------------------------------
// Optional. The section only appears when /api/ask answers its health check,
// so the page is complete without it. ?agent=mock uses canned data for testing.
const askLog = $("#askLog"), askForm = $("#askForm"), askInput = $("#askInput"), send = askForm.querySelector("button");
const wait = (ms) => new Promise((r) => setTimeout(r, still.matches ? 0 : ms));
const mock = new URLSearchParams(location.search).get("agent") === "mock";
async function api(q) {
  if (mock) { await wait(700); return { trace: [{ tool: "search_projects", args: { query: q }, ms: 4, note: "3 matches" }, { tool: "get_project", args: { id: "traceintel" }, ms: 2, note: "TraceIntel" }], answer: "This is test data. Eshita built TraceIntel and DevPulse, which are live, and ARIS, which has a recorded demo.", links: [{ label: "TraceIntel", href: "#project-traceintel" }] }; }
  const r = await fetch("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q }) });
  if (!r.ok) throw new Error(r.status === 429 ? "limit" : "down");
  return r.json();
}
(async () => {
  try { if (!mock) { const r = await fetch("/api/ask"); if (!r.ok || !(await r.json()).ok) return; } } catch { return; }
  if (mock) $("#agentMode").textContent = "Test mode. This AI agent";
  $("#ask").hidden = $("#askLink").hidden = false;
  if (location.hash === "#ask") $("#ask").scrollIntoView();
})();

const SUGGEST = $$(".ask-idle button").map((b) => b.textContent), asked = new Set();
askLog.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b || send.disabled) return;
  askInput.value = b.textContent; askForm.requestSubmit();
});
const fmtArgs = (o) => Object.entries(o || {}).map(([k, v]) => `${k}: "${esc(String(v).slice(0, 40))}"`).join(", ");
const link = (l) => (/^(https?:|\/|#)/.test(l.href) ? `<a href="${esc(l.href)}"${/^https?:/.test(l.href) ? ' target="_blank" rel="noreferrer"' : ""}>${esc(l.label)}</a>` : "");

askForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const q = askInput.value.trim(); if (!q || send.disabled) return;
  asked.add(q); askInput.value = ""; send.disabled = true;
  const turn = document.createElement("div");
  turn.innerHTML = `<p class="ask-q">${esc(q)}</p><ol class="ask-spans"><li>Choosing tools…</li></ol>`;
  askInput.focus({ preventScroll: true }); askLog.replaceChildren(turn);
  const spans = turn.querySelector(".ask-spans");
  try {
    const res = await api(q); spans.innerHTML = "";
    for (const s of res.trace) {
      spans.insertAdjacentHTML("beforeend", `<li><span class="s-tool">${esc(s.tool)}(<em>${fmtArgs(s.args)}</em>)</span><span>${Number(s.ms) || 0} ms</span><span class="s-note">${esc(s.note || "")}</span></li>`);
      await wait(200);
    }
    const n = res.trace.length, next = SUGGEST.filter((s) => !asked.has(s)).slice(0, 2);
    turn.insertAdjacentHTML("beforeend", `<div class="ask-a"><p class="ask-text">${esc(res.answer)}</p><p class="ask-meta">${n} tool call${n === 1 ? "" : "s"}. ${res.mode === "preset" ? "Fixed answer from this site's data, no AI model." : res.check?.status === "fallback" ? "The AI's answer failed the check, so this is the site's own data." : `AI answer.${res.check ? ` ${res.check.checked} names and numbers checked against the tool results${res.check.status === "repaired" ? ", after one correction" : ""}.` : ""}`}</p>${res.links?.length ? `<p class="ask-links">${res.links.map(link).join("")}</p>` : ""}</div>${next.length ? `<div class="ask-follow">${next.map((s) => `<button type="button">${s}</button>`).join("")}</div>` : ""}`);
  } catch (err) {
    spans.remove();
    const p = document.createElement("p"); p.className = "ask-a";
    p.textContent = (err.message === "limit" ? "That's the question limit for now." : "The agent isn't answering right now.") + " The résumé has everything, or email me directly.";
    turn.appendChild(p);
  }
  send.disabled = false; askInput.focus({ preventScroll: true });
});
