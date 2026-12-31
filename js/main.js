const $ = (s, r = document) => r.querySelector(s), still = matchMedia("(prefers-reduced-motion:reduce)"), small = matchMedia("(max-width:860px)");
const h = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) k in e && k !== "style" ? (e[k] = v) : e.setAttribute(k, v); e.append(...kids); return e; };
// Every project's page is already in the HTML (js/render.js at build time); this file opens and closes them.
const arts = [...document.querySelectorAll("article.p")], P = arts.map((a) => ({ id: a.id, name: $("h2", a).textContent }));
const home = $("#home"), page = $("#page"), list = $("#list"), first = $(".first"), canvas = $("#room"), ask = $("dialog"), cap = $(".cap");
let open = -1, paused = still.matches, top = 0;

// If js/stage.js didn't load, every call to it does nothing and the rest of the page still works.
const stage = window.createStage?.(canvas, $("#glow"), [...document.querySelectorAll("#work video")]) ?? new Proxy({}, { get: () => () => 0 });
stage.onfront = (i) => {
  [...list.children].forEach((e, j) => e.classList.toggle("on", j === i));
  $("b", cap).textContent = P[i].name; $("p", cap).textContent = $(".sub", list.children[i]).textContent; $("a", cap).href = "#" + P[i].id; $("a", cap).setAttribute("aria-label", "See " + P[i].name);
};
// Scrolling moves the screens and nothing else: the page never moves its own scroll position.
function scrolled() { if (open >= 0) return; stage.scroll(scrollY); canvas.classList.toggle("off", scrollY > innerHeight * .03); first.classList.toggle("gone", !small.matches && scrollY > innerHeight * .12); }
addEventListener("scroll", scrolled, { passive: true });
addEventListener("resize", () => { stage.size(); scrolled(); }); document.fonts.ready.then(() => stage.size());
// The page takes on the colours of the card under the pointer.
$("#work").addEventListener("pointerover", (e) => { const li = e.target.closest("li"); if (li) stage.tone([...li.parentNode.children].indexOf(li)); }); first.addEventListener("pointerover", () => stage.tone(null));

// Drag to turn the screens, click one to open it. Up and down still scrolls the page on a touch screen.
let down = null;
canvas.addEventListener("pointerdown", (e) => { if (e.button) return; down = { x: e.clientX, t: e.timeStamp, last: e.clientX, v: 0, far: 0 }; canvas.setPointerCapture(e.pointerId); stage.grab(); });
canvas.addEventListener("pointermove", (e) => {
  const box = canvas.getBoundingClientRect(); if (!down) { if (e.pointerType !== "touch") canvas.style.cursor = stage.pick(e.clientX - box.left, e.clientY - box.top) < 0 ? "grab" : "pointer"; return; }
  const dt = Math.max(1, e.timeStamp - down.t); down.v = down.v * .6 + (e.clientX - down.last) / dt * .4; down.last = e.clientX; down.t = e.timeStamp; down.far = Math.max(down.far, Math.abs(e.clientX - down.x)); stage.pull(e.clientX - down.x, down.v);
});
canvas.addEventListener("pointerup", (e) => { if (!down) return; const click = down.far < 6, box = canvas.getBoundingClientRect(); if (click || e.timeStamp - down.t > 80) stage.pull(e.clientX - down.x, 0); down = null; stage.drop(); const i = click ? stage.pick(e.clientX - box.left, e.clientY - box.top) : -1; if (i >= 0) location.hash = P[i].id; });
canvas.addEventListener("pointercancel", () => { down = null; stage.drop(); });
addEventListener("pointermove", (e) => e.pointerType !== "touch" && stage.look(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true });
list.addEventListener("focusin", (e) => { const i = [...list.children].indexOf(e.target.closest("li.pr")); if (i >= 0 && !small.matches && e.target.matches(":focus-visible")) stage.go(i); });
let intent; list.addEventListener("pointerover", (e) => { const li = e.target.closest("li.pr"); clearTimeout(intent); if (li && !small.matches && e.pointerType !== "touch") intent = setTimeout(() => stage.go([...list.children].indexOf(li)), 90); });
list.addEventListener("pointerleave", () => clearTimeout(intent));

function play() {
  stage.play(!paused && !ask.open);
  for (const v of page.querySelectorAll("video.m")) !paused && !ask.open && arts[open]?.contains(v) ? v.play().catch(() => {}) : v.paused || v.pause();
  for (const b of document.querySelectorAll("[data-pause]")) { b.hidden = false; b.textContent = paused ? "Play" : "Pause"; }
}
// Only the clips on screen play, so a slow machine never decodes them all at once.
const seen = new IntersectionObserver((es) => { for (const e of es) e.target.dataset.seen = e.isIntersecting ? "1" : "0"; play(); });
document.querySelectorAll("#work video").forEach((v) => { v.dataset.seen = "0"; seen.observe(v); });

function fill(i) { const box = $("[data-try]", arts[i]), demo = window.TRY?.[P[i].id]; if (box && demo && box.hidden) { box.replaceChildren(h("div")); demo(box.firstChild); box.hidden = false; } }
function route(now) {
  const i = P.findIndex((p) => "#" + p.id === location.hash), from = open; if (i === from) return;
  const swap = () => {
    ask.open && ask.close(); if (from < 0) top = scrollY; open = i; home.hidden = i >= 0;
    document.title = (i < 0 ? "" : P[i].name + ", ") + "Eshita Kundu, AI engineer";
    arts.forEach((a, j) => a.classList.toggle("open", j === i));
    if (i < 0) { scrollTo(0, top); stage.show(true); stage.size(); scrolled(); $(small.matches || top > innerHeight * .5 ? "h3 a" : ".row", (small.matches || top > innerHeight * .5 ? $("#work ol") : list).children[from]).focus({ preventScroll: true }); }
    else { stage.show(false); fill(i); scrollTo(0, 0); $("h2", arts[i]).focus({ preventScroll: true }); }
    play();
  };
  now === true || still.matches || !document.startViewTransition ? swap() : document.startViewTransition(swap);
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if ("pause" in b.dataset) { paused = !paused; play(); }
  if ("turn" in b.dataset) stage.go((stage.front() + +b.dataset.turn + P.length) % P.length);
  if ("ask" in b.dataset) { ask.showModal(); play(); }
  if ("close" in b.dataset) ask.close();
  if ("copy" in b.dataset) { try { await navigator.clipboard.writeText("eshita.kundu.2026@gmail.com"); b.textContent = "Copied"; } catch { b.textContent = "Select the address above to copy it"; } setTimeout(() => (b.textContent = "Copy email"), 2500); }
});
addEventListener("keydown", (e) => { if (e.key === "Escape" && open >= 0 && !ask.open) location.hash = ""; if (e.key === "/" && !ask.open && !$("[data-ask]").hidden && !e.target.closest("input,textarea,[contenteditable]")) { e.preventDefault(); ask.showModal(); play(); } });
ask.addEventListener("close", play); ask.addEventListener("click", (e) => e.target === ask && ask.close());
addEventListener("hashchange", route); small.addEventListener("change", play);

// Ask my AI agent. Optional: its buttons only appear when /api/ask answers, so the page is complete without it.
const LOOK = { search_projects: "my projects", get_project: "one project in detail", get_open_source: "my open-source work", get_background: "my background" };
fetch("/api/ask").then((r) => r.ok && r.json()).then((d) => { if (d?.ok) document.querySelectorAll("[data-ask]").forEach((b) => (b.hidden = false)); }).catch(() => {});
async function answer(q) {
  const box = $(".ans", ask), send = $("form button", ask), say = (...kids) => box.replaceChildren(...kids); if (send.disabled) return;
  send.disabled = true; box.hidden = false; say(h("p", { className: "t" }, "Looking…"));
  try {
    const r = await fetch("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q }) });
    if (!r.ok) throw r.status;
    const d = await r.json(), how = d.mode === "preset" ? "This is a fixed answer from the site’s data." : d.check?.status === "fallback" ? "The model’s answer didn’t match what it looked up, so this comes straight from the site’s data." : "";
    say(h("p", { className: "t" }, `Looked up ${[...new Set(d.trace.map((t) => LOOK[t.tool] || t.tool))].join(" and ")}. ${how}`), h("p", { className: "a" }, d.answer),
      h("div", { className: "acts" }, ...(d.links || []).filter((l) => /^(https?:|\/|#)/.test(l.href)).map((l) => h("a", { className: "btn", href: l.href }, l.label))));
  } catch (e) { say(h("p", { className: "a" }, (e === 429 ? "That’s the question limit for now." : "The agent isn’t answering right now.") + " My résumé covers most of it, or you can email me.")); }
  send.disabled = false;
}
$(".qs", ask).addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) answer(b.textContent); });
$("form", ask).addEventListener("submit", (e) => { e.preventDefault(); const q = e.target.q.value.trim(); if (q) answer(q); });

history.scrollRestoration = "manual"; // each project opens at its top, and the home page returns to where it was
route(true); scrolled(); play();
