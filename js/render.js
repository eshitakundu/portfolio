// Turns data.js into the home page's HTML. Build-time only: scripts/build.mjs runs it
// and writes the result into index.html, so visitors never download the data or this file.
const esc = (s) => String(s).replace(/&(?![a-z#0-9]+;)/gi, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");
const DEMOS = ["traceintel", "gaia", "devpulse"]; // the projects with something to try on the page (js/try.js)

const clip = (p, size = "") => `<video class="m" muted loop playsinline preload="none" poster="assets/media/${p.id}.webp" src="assets/media/${p.id}${size}.mp4" role="img" aria-label="${esc(p.alt)}"></video>`;
const line = ([name, text, href]) => `<li><b>${href ? `<a href="${esc(href)}">${esc(name)}</a>` : esc(name)}</b><span>${esc(text)}</span></li>`;

export function renderAll({ PROJECTS, SITE, GITHUB }) {
  const list = PROJECTS.map((p) => `<li class="pr" style="--c:${p.color}"><a class="row" href="#${p.id}">${esc(p.name)}</a><div class="sub"><p>${esc(p.line)}</p></div></li>`).join("\n");
  // The same projects as plain, readable cards under the spiral: what it is, one result, where to look.
  const work = PROJECTS.map((p) => `<li style="--c:${p.color}"><a class="shot" href="#${p.id}" tabindex="-1" aria-hidden="true">${clip(p, "-s")}</a><div><h3><a href="#${p.id}">${esc(p.name)}</a></h3><p class="what">${esc(p.line)}</p><p class="proof">${esc(p.proof)}</p><p class="stack">${esc(p.stack)}</p><div class="acts"><a class="btn main" href="#${p.id}" aria-label="Read about ${esc(p.name)}">Read more</a><a class="btn" href="${esc(p.links[0][1])}">${esc(p.links[0][0])}</a></div></div></li>`).join("\n");

  const projects = PROJECTS.map((p, i) => {
    const next = PROJECTS[(i + 1) % PROJECTS.length];
    return `<article class="p w" id="${p.id}" style="--c:${p.color}"><header class="top"><a href="#">Eshita Kundu</a><nav aria-label="Site"><a href="#">All projects</a><a href="assets/Eshita_Kundu_Resume.pdf">Résumé</a><a href="mailto:eshita.kundu.2026@gmail.com">Email</a></nav></header>
<div class="hero">${clip(p)}<button class="btn" data-pause hidden>Pause</button></div>
<div class="body"><div class="pair head"><div><h2 tabindex="-1">${esc(p.name)}</h2><p class="stack">${esc(p.stack)}</p></div><div><p class="lead">${esc(p.lead)}</p><div class="acts">${p.links.map(([label, href], n) => `<a class="btn${n ? "" : " main"}" href="${esc(href)}">${esc(label)}</a>`).join("")}</div></div></div>
${DEMOS.includes(p.id) ? '<section class="try-wrap" data-try hidden></section>\n' : ""}<dl class="facts">${p.facts.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>
<a class="next" href="#${next.id}"><div><span>Next project</span><b>${esc(next.name)}</b></div><i><img src="assets/media/${next.id}.webp" alt="" loading="lazy" width="1600" height="1000"></i></a></div></article>`;
  }).join("\n");

  const background = [...SITE.background, ["GitHub", `${fmt(GITHUB.yearContributions)} contributions in the last year.`, "https://github.com/eshitakundu"]];
  return { intro: esc(SITE.intro), list, work, projects, background: background.map(line).join("\n"), more: SITE.more.map(line).join("\n") };
}
