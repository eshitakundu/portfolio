const $ = (s, r = document) => r.querySelector(s), still = matchMedia("(prefers-reduced-motion:reduce)"), small = matchMedia("(max-width:860px)");
const h = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) k in e && k !== "style" ? (e[k] = v) : e.setAttribute(k, v); e.append(...kids); return e; };
// Every project's page is already in the HTML (js/render.js at build time); this file opens and closes them.
const arts = [...document.querySelectorAll("article.p")], P = arts.map((a) => ({ id: a.id, name: $("h2", a).textContent })), current = () => $(".p.open");
const src = (p) => `assets/media/${p.id}.mp4`, poster = (p) => `assets/media/${p.id}.webp`;
const home = $("#home"), room = $("#room"), page = $("#page"), list = $("#list"), hit = $(".hit"), ask = $("dialog");
let at = 0, open = -1, paused = still.matches, top = 0, turn = 0, busy = false, gone = false;

let stage = null; const lost = () => { stage = null; document.documentElement.classList.add("flat"); pick(at); play(); };
try { stage = window.createStage?.(room.firstElementChild, P.map((p) => ({ id: p.id, src: src(p), poster: poster(p) }))) || null; } catch (e) { console.error(e); }
if (stage) stage.onlost = lost; document.documentElement.classList.toggle("flat", !stage);
// The sheet's click area is set only once the sheet is at rest; mid-move it could cover the list.
let rest; const place = () => { clearTimeout(rest); hit.hidden = !!stage; rest = setTimeout(() => { const r = open < 0 && !small.matches && stage?.rect(at); if (r) { Object.assign(hit.style, { left: r.left - hit.parentElement.getBoundingClientRect().left + "px", top: r.top - hit.parentElement.getBoundingClientRect().top + "px", width: r.width + "px", height: r.height + "px" }); hit.hidden = false; } }, 700); };
// No graphics chip, or acceleration switched off: the same stack as plain framed pictures, which the processor can move smoothly.
const flat = (i) => { if (stage) return; if (!hit.firstChild) hit.append(...P.map((p) => h("i", {}, h("img", { src: poster(p), alt: "" })))); [...hit.children].forEach((e, j) => e.style.setProperty("--d", (j - i + P.length) % P.length)); };
// The first screen stays put while the page scrolls past it, one project for every STEP of its height. However a project
// is picked, the scroll position moves to match (nothing visible shifts), so the next scroll carries on from there.
const STEP = .14, first = $(".first"); let lift = 0, step = 1, end = 0, idle;
function lay() { if (home.hidden) return; step = innerHeight * STEP; lift = Math.max(0, first.offsetHeight - innerHeight); end = lift + step * (P.length - 1); document.documentElement.style.setProperty("--run", end - lift + "px"); document.documentElement.style.setProperty("--lift", -lift + "px"); }
const pinned = () => open < 0 && !small.matches && scrollY <= end + 1;
addEventListener("scroll", () => {
  if (open >= 0 || small.matches) return; later();
  const i = Math.max(0, Math.min(P.length - 1, Math.round((scrollY - lift) / step))), g = scrollY > end + innerHeight;
  if (i !== at) pick(i, true); if (g !== gone) { gone = g; play(); }
}, { passive: true });
// Left alone, the stack deals the next project every seven seconds. Pause stops it.
function later() { clearTimeout(idle); idle = setTimeout(() => pinned() && !paused && !ask.open && !document.hidden ? pick((at + 1) % P.length) : later(), 7000); }
for (const e of ["pointermove", "keydown"]) addEventListener(e, later, { passive: true });
function pick(i, scrolled) { at = i; later(); if (!scrolled && pinned()) scrollTo(0, lift + i * step); [...list.children].forEach((e, j) => e.classList.toggle("on", j === i)); hit.href = "#" + P[i].id; stage?.go(i, scrolled); flat(i); place(); }
function play() {
  stage?.setPaused(paused || ask.open || gone && open < 0);
  for (const v of document.querySelectorAll("video.m")) !paused && !ask.open && !busy && !v.hidden && v.dataset.seen !== "0" && (open < 0 ? small.matches : current()?.contains(v)) ? v.play().catch(() => {}) : v.paused || v.pause();
  for (const b of document.querySelectorAll("[data-pause]")) { b.hidden = false; b.textContent = paused ? "Play" : "Pause"; }
}
// Only the clips on screen play, so a phone never decodes them all at once.
const seen = new IntersectionObserver((es) => { for (const e of es) e.target.dataset.seen = e.isIntersecting ? "1" : "0"; play(); });
document.querySelectorAll("li video").forEach((v) => { v.dataset.seen = "0"; seen.observe(v); });

function render(i) {
  arts.forEach((a, j) => { a.classList.toggle("open", j === i); a.classList.remove("landed", "now"); });
  return arts[i];
}
function fill(i) { const box = $("[data-try]", arts[i]), demo = window.TRY?.[P[i].id]; if (box && demo) { box.replaceChildren(h("div")); demo(box.firstChild); box.hidden = false; } }
// The sheet's own video moves into the page, so the footage never restarts; it goes back before the sheets return.
function take(i, a) { const v = !small.matches && stage?.video(i), own = $(".hero .m", a); if (v) { v.className = "m"; v.poster = poster(P[i]); v.setAttribute("role", "img"); v.setAttribute("aria-label", own.getAttribute("aria-label")); own.hidden = true; own.before(v); } }
function give() { for (const v of document.querySelectorAll(".hero .m")) if (P.some((_, i) => stage?.video(i) === v)) { v.nextElementSibling.hidden = false; v.className = ""; v.remove(); } }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function route(first) {
  const i = P.findIndex((p) => "#" + p.id === location.hash), from = open; if (i === from) return;
  const mine = ++turn; busy = false; ask.open && ask.close(); open = i;
  document.title = (i < 0 ? "" : P[i].name + ", ") + "Eshita Kundu, AI engineer";
  if (i < 0) {
    const box = $(".hero", arts[from]).getBoundingClientRect(); give();
    arts[from].classList.remove("open"); home.hidden = false; lay(); scrollTo(0, top); pick(from); move();
    const back = () => mine === turn && home.classList.remove("leaving");
    if (stage && !small.matches) { stage.hide(false); stage.shrink(from, () => { back(); place(); }, box); setTimeout(back, 650); } else back(); $(".row", list.children[from]).focus({ preventScroll: true }); return play();
  }
  if (from < 0) { top = scrollY; home.classList.add("leaving"); move(); if (stage && !small.matches && first !== true) await wait(still.matches ? 0 : 140); if (mine !== turn) return; home.hidden = true; }
  // From one project to the next, the picture at the foot of the page grows into the new page's own.
  const next = from >= 0 && !still.matches && $(".next", arts[from]), box = next?.hash === location.hash && $("i", next).getBoundingClientRect(), on = box && box.top < innerHeight;
  busy = on; const hero = $(".hero", show(i, !on && (first === true || from >= 0), on)); if (!on) return;
  const r = hero.getBoundingClientRect(), k = box.width / r.width, cut = Math.max(0, r.height - box.height / k);
  hero.animate({ transform: [`translate(${box.left - r.left}px,${box.top - r.top}px) scale(${k})`, "none"], clipPath: [`inset(0 0 ${cut}px 0 round 15px)`, "inset(0 round 15px)"] }, { duration: 800, easing: "cubic-bezier(.3,.7,.15,1)" })
    .finished.catch(() => {}).then(() => { if (mine === turn) { busy = false; play(); fill(i); } }); // the demo is built once the picture has landed, so it can't hold a frame up
}
function show(i, now, grown) {
  const mine = turn; give(); pick(i); const a = render(i); grown || fill(i); scrollTo(0, 0); $("h2", a).focus({ preventScroll: true });
  const land = () => { if (mine !== turn || a.classList.contains("landed")) return; take(i, a); if (now) a.classList.add("now"); a.classList.add("landed"); play(); requestAnimationFrame(() => requestAnimationFrame(() => mine === turn && stage?.hide(true))); };
  if (stage && !small.matches && !now && !grown) { setTimeout(land, 1400); /* text never waits on a slow graphics chip */ stage.hide(false); stage.grow(i, $(".hero", a).getBoundingClientRect(), land); } else land();
  return a;
}
// On the home page the room scrolls with the first screen; behind a project it stays put.
const move = () => document.documentElement.classList.toggle("inside", open >= 0);
// A short pause before a sheet is dealt, so sweeping down the list makes one move and not six.
let intent; list.addEventListener("pointerover", (e) => { const li = e.target.closest("li.pr"); clearTimeout(intent); if (li && !small.matches && e.pointerType !== "touch") { const i = [...list.children].indexOf(li); intent = setTimeout(() => i !== at && open < 0 && pick(i), 70); } });
list.addEventListener("pointerleave", () => clearTimeout(intent));
list.addEventListener("focusin", (e) => { const i = [...list.children].indexOf(e.target.closest("li.pr")); if (i >= 0 && i !== at && !small.matches) pick(i); });
list.addEventListener("keydown", (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); $(".row", list.children[(at + d + P.length) % P.length]).focus(); } });
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if ("pause" in b.dataset) { paused = !paused; play(); }
  if ("ask" in b.dataset) { ask.showModal(); play(); }
  if ("close" in b.dataset) ask.close();
  if ("copy" in b.dataset) { try { await navigator.clipboard.writeText("eshita.kundu.2026@gmail.com"); b.textContent = "Copied"; } catch { b.textContent = "Select the address above to copy it"; } setTimeout(() => (b.textContent = "Copy email"), 2500); }
});
addEventListener("keydown", (e) => { if (e.key === "Escape" && open >= 0 && !ask.open) location.hash = ""; if (e.key === "/" && !ask.open && !$("[data-ask]").hidden && !e.target.closest("input,textarea,[contenteditable]")) { e.preventDefault(); ask.showModal(); play(); } });
ask.addEventListener("close", play); ask.addEventListener("click", (e) => e.target === ask && ask.close());
addEventListener("hashchange", route); addEventListener("resize", () => { const was = pinned(); lay(); stage?.resize(); was && scrollTo(0, lift + at * step); place(); }); small.addEventListener("change", play);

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

history.scrollRestoration = "manual"; // each project opens at its top, and the list returns to where it was
lay();
pick(Math.max(0, P.findIndex((p) => "#" + p.id === location.hash))); play(); route(true);
