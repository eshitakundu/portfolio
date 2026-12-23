// Turns data.js into the home page's HTML. Build-time only: scripts/build.mjs runs it
// and writes the result into index.html, so visitors never download the data or this file.
const esc = (s) => String(s).replace(/&(?![a-z#0-9]+;)/gi, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const ext = (h) => (/^https?:/.test(h) ? ' target="_blank" rel="noreferrer"' : "");
const a = (href, text) => `<a href="${esc(href)}"${ext(href)}>${text}</a>`;
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");
const ANSWERS = { revoke: "Remove", check: "Check", leave: "Leave" };

// Lines of dashes, one dash per token, every full line the same width. Dash lengths come from a
// fixed sequence, so a rebuild draws the same picture. Returns the path and each line's y.
const W = 840, PITCH = 19, GAP = 6;
function dashes(count, top, seed) {
  const rows = []; let row = [], used = 0;
  for (let i = 0; i < count; i++) {
    seed = (seed * 16807) % 2147483647;
    const w = 6 + (seed % 17);
    if (used + w > W) { rows.push(row); row = []; used = 0; }
    row.push(w); used += w + GAP;
  }
  rows.push(row);
  let d = "";
  rows.forEach((r, i) => {
    const spare = i < rows.length - 1 ? W - r.reduce((n, w) => n + w, 0) - GAP * (r.length - 1) : 0;
    r.forEach((w, k) => { w += Math.floor(spare / r.length) + (k < spare % r.length ? 1 : 0); d += k ? `m${GAP} 0h${w}` : `M0 ${top + i * PITCH}h${w}`; });
  });
  return { d, y: rows.map((_, i) => top + i * PITCH), end: top + rows.length * PITCH };
}

export function renderAll({ HOME, SKILLS, GITHUB }) {
  const oss = HOME.oss, pr = (n) => a(`https://github.com/amd/gaia/pull/${n}`, `#${n}`);

  // What GAIA sends the model now, above what it used to send, drawn to the same scale.
  const tokens = () => {
    const { before, after } = oss.tokens;
    const now = dashes(after, 5, 11), rest = dashes(before, now.end + 12, 29), H = rest.end - PITCH + 5;
    const pct = (y) => `${((y / H) * 100).toFixed(2)}%`;
    return `<div class="tokens"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path class="rest" d="${rest.d}"/><path class="now" d="${now.d}"/></svg>
<div class="hang"><p style="top:${pct(now.y[2])}"><b>${fmt(after)} after:</b> relevant tools and a menu</p><p style="top:${pct(rest.y[17])}"><b>${fmt(before)} before:</b> every tool described</p></div></div>`;
  };

  const gaia = () => `<ul class="prs">${oss.changes.map((t, i) => (![8535, 6525, 10862].includes(oss.changePrs[i]) ? `<li>${t.replace(/\.$/, "")} ${pr(oss.changePrs[i])}</li>` : "")).join("")}<li>Corrected the documentation ${oss.merged.filter((n) => !oss.changePrs.includes(n)).map(pr).join(" and ")}</li></ul>`;

  const cases = () => {
    const who = [["rules", "Rules"], ["sup", "Nemotron 3.5 Super"], ["ultra", "Nemotron 3 Ultra"]], T = HOME.test;
    const h = (role, tag, attrs, html) => `<${tag} role="${role}"${attrs}>${html}</${tag}>`; // roles survive the phone layout's display:block
    return `<table role="table"><caption>Eight test cases, with simulated blockchain data. Each model ran once with its reasoning mode off, November 2026.</caption>
<thead role="rowgroup"><tr role="row">${["Case", "Expected answer", ...who.map(([, l]) => l)].map((l) => h("columnheader", "th", ' scope="col"', l)).join("")}</tr></thead>
<tbody role="rowgroup">${T.map((c) => `<tr role="row" data-a="${c.a}">${h("rowheader", "th", ' scope="row"', c.q)}${h("cell", "td", ' class="want"', `<b>${ANSWERS[c.a]}.</b> ${c.why}`)}${who.map(([k, l]) => h("cell", "td", ` data-who="${k}" data-l="${l}"${c[k] ? "" : ' class="wrong"'}`, `<span>${c[k] ? "Right" : "Wrong"}${k === "sup" && c.late ? "*" : ""}</span>`)).join("")}</tr>`).join("")}</tbody>
<tfoot role="rowgroup"><tr role="row">${h("rowheader", "th", ' scope="row"', "Total")}${h("cell", "td", ' class="want"', "")}${who.map(([k, l]) => h("cell", "td", ` data-l="${l}"`, `<b>${T.reduce((n, c) => n + c[k], 0)}</b>`)).join("")}</tr></tfoot></table>`;
  };

  const item = (m) => {
    const note = [m.note, m.tag].filter(Boolean).join(", ");
    return `<li><h3>${a(m.href, m.name)}</h3><p>${m.plain}.${note ? ` <em>${note}</em>` : ""}</p></li>`;
  };
  // Six are shown here; the smaller ones are left to GitHub and the agent.
  const list = () => {
    const all = HOME.more.filter((m) => !m.onPage), ul = (x) => `<ul class="index">${x.map(item).join("")}</ul>`;
    return `${ul(all.slice(0, 6))}<p class="rest-link">${a("https://github.com/eshitakundu?tab=repositories", "The rest are on my GitHub")}, apart from two hackathon projects: ${all.filter((m) => ["Ebbflow", "Origami Verse"].includes(m.name)).map((m) => a(m.href, m.name)).join(" and ")}.</p>`;
  };

  const contributions = () => `<ul class="plain">${oss.others.filter((x) => !x.onPage).map((x) => `<li>${a(x.href, `<b>${x.name}</b>`)} ${x.text}.</li>`).join("")}</ul>
<p class="small">${fmt(GITHUB.yearContributions)} contributions on ${a("https://github.com/eshitakundu", "GitHub")} in the last year.</p>`;

  const skills = () => `<dl>${Object.entries(SKILLS).map(([k, v]) => `<div><dt>${k}</dt><dd>${v.join(", ")}</dd></div>`).join("")}</dl>`;

  return { tokens: tokens(), gaia: gaia(), cases: cases(), list: list(), contributions: contributions(), skills: skills() };
}
