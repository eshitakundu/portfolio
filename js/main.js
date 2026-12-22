// Browser behaviour for the home page. The content is already in the HTML
// (js/render.js at build time), so everything here is an enhancement.
import { check, explain, tokens } from "./check.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const still = matchMedia("(prefers-reduced-motion: reduce)");

$("#year").textContent = new Date().getFullYear();
const tick = () => { $("#localClock").textContent = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }).format(new Date()); };
tick(); setInterval(tick, 30000);

// Header: mark the section being read.
const navLinks = $$(".site-header nav a[href^='#']");
const spy = new IntersectionObserver((es) => es.forEach((e) => {
  const link = navLinks.find((l) => l.hash === "#" + e.target.id);
  if (e.isIntersecting) link.setAttribute("aria-current", "true"); else link.removeAttribute("aria-current");
}), { rootMargin: "-45% 0px -54% 0px" });
navLinks.forEach((l) => spy.observe($(l.hash)));

// On phones the longer parts start closed. Without JavaScript they stay open.
const phone = matchMedia("(max-width: 600px)");
const fold = () => $$("details.how, details.group:nth-of-type(-n+2)").forEach((d) => { d.open = !phone.matches; });
if (phone.matches) fold();
phone.addEventListener("change", fold);

// ---- The checker -----------------------------------------------------------
const ck = $("#checker"), ckInput = $("#ckInput"), ckSource = $("#ckSource"), ckTry = $$(".ck-try button");
const sourceWords = [...ckSource.children], sourceText = ckSource.textContent;
let say;
function runCheck() {
  const r = check(ckInput.value, sourceText);
  ck.dataset.verdict = r.verdict;
  sourceWords.forEach((el, i) => el.classList.toggle("hit", r.hits.includes(i)));
  $("#ckWords").innerHTML = r.verdict === "short" ? "" : r.words.map((x) => (x.ok ? `<span>${esc(x.w)}</span>` : `<s>${esc(x.w)}</s>`)).join(" ");
  ckTry.forEach((b) => b.setAttribute("aria-pressed", b.dataset.claim === ckInput.value));
  const label = { kept: "Kept", dropped: "Dropped", short: "" }[r.verdict];
  // Wait for a pause in typing, so screen readers hear one verdict and not one per key.
  clearTimeout(say);
  say = setTimeout(() => { $("#ckVerdict").innerHTML = (label ? `<b>${label}</b> ` : "") + `<span>${esc(explain(r))}</span>`; }, 120);
}
ckInput.addEventListener("input", runCheck);
ckInput.addEventListener("keydown", (e) => { if (e.key === "Enter") e.preventDefault(); });
ckTry.forEach((b) => b.addEventListener("click", () => { ckInput.value = b.dataset.claim; runCheck(); }));
if (tokens(ckInput.value).length) runCheck();

// ---- Project clips: play only on screen, never for reduced motion, always pausable ----
const clips = new IntersectionObserver((es) => es.forEach((e) => {
  const v = e.target;
  if (e.isIntersecting && !still.matches && !v.dataset.stopped) v.play().catch(() => {}); else v.pause();
}), { threshold: 0.4 });
$$(".shot video").forEach((v) => {
  const b = v.parentElement.querySelector(".pause"), name = b.getAttribute("aria-label").replace(/^Pause /, "");
  const sync = () => { const t = v.paused ? "Play" : "Pause"; b.textContent = t; b.setAttribute("aria-label", `${t} ${name}`); b.classList.toggle("on", v.paused); };
  b.addEventListener("click", () => { if (v.paused) { delete v.dataset.stopped; v.play().catch(() => {}); } else { v.dataset.stopped = "1"; v.pause(); } });
  v.addEventListener("play", sync); v.addEventListener("pause", sync); sync(); clips.observe(v);
});

// ---- Full demos open in a dialog, loaded only when asked for ----
const player = $("#player"), frame = $("#playerFrame");
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-video]"); if (!b) return;
  frame.title = b.dataset.title; frame.src = b.dataset.video; player.showModal();
});
$("#playerClose").addEventListener("click", () => player.close());
player.addEventListener("click", (e) => { if (e.target === player) player.close(); });
player.addEventListener("close", () => { frame.src = "about:blank"; });

// ---- Contribution calendar: fills in once; on phones it opens on the latest weeks ----
const cal = $(".gh-cal"), scroller = $(".gh-scroll");
scroller.scrollLeft = scroller.scrollWidth;
new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { cal.classList.add("play"); o.disconnect(); } }), { threshold: 0.3 }).observe(cal);

const emailCopy = $("#emailCopy"), copyStatus = $("#copyStatus");
emailCopy.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(emailCopy.dataset.email); } catch { copyStatus.textContent = "Couldn't copy. Select the address instead."; return; }
  emailCopy.textContent = "Copied"; copyStatus.textContent = "Email address copied.";
  setTimeout(() => { emailCopy.textContent = "Copy email"; copyStatus.textContent = ""; }, 2500);
});

// ---- Ask my AI agent ---------------------------------------------------------
// Optional. The section only appears when /api/ask answers its health check,
// so the page is complete without it. ?agent=mock uses canned data for testing.
const askLog = $("#askLog"), askForm = $("#askForm"), askInput = $("#askInput"), send = askForm.querySelector("button");
const nodes = $$(".agent-graph li"), wait = (ms) => new Promise((r) => setTimeout(r, still.matches ? 0 : ms));
const mock = new URLSearchParams(location.search).get("agent") === "mock";
async function api(q) {
  if (mock) { await wait(700); return { trace: [{ tool: "search_projects", args: { query: q }, ms: 4, note: "3 matches" }, { tool: "get_project", args: { id: "traceintel" }, ms: 2, note: "TraceIntel" }], answer: "This is test data. She built TraceIntel and DevPulse, which are live, and ARIS, which has a recorded demo.", links: [{ label: "TraceIntel", href: "#project-traceintel" }] }; }
  const r = await fetch("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q }) });
  if (!r.ok) throw new Error(r.status === 429 ? "limit" : "down");
  return r.json();
}
(async () => {
  try { if (!mock) { const r = await fetch("/api/ask"); if (!r.ok || !(await r.json()).ok) return; } } catch { return; }
  if (mock) $("#agentMode").textContent = "Test mode. It";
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
  askLog.replaceChildren(turn);
  nodes.forEach((n) => { n.classList.remove("hit"); delete n.dataset.result; });
  const spans = turn.querySelector(".ask-spans");
  try {
    const res = await api(q); spans.innerHTML = "";
    for (const s of res.trace) {
      spans.insertAdjacentHTML("beforeend", `<li><span class="s-tool">${esc(s.tool)}(<em>${fmtArgs(s.args)}</em>)</span><span>${Number(s.ms) || 0} ms</span><span class="s-note">${esc(s.note || "")}</span></li>`);
      const node = nodes.find((n) => n.dataset.tool === s.tool);
      if (node) { node.classList.add("hit"); node.dataset.result = s.note || "done"; }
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
