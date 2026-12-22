// Turns data.js into the home page's HTML. Build-time only: scripts/build.mjs runs it
// and writes the result into index.html, so visitors never download the data or this file.
const esc = (s) => String(s).replace(/&(?![a-z#0-9]+;)/gi, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const ext = (h) => (/^https?:/.test(h) ? ' target="_blank" rel="noreferrer"' : "");
const a = (href, text) => `<a href="${esc(href)}"${ext(href)}>${text}</a>`;
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");
const ANSWERS = { revoke: "Revoke", check: "Check", leave: "Leave" };

export function renderAll({ CASES, HOME, FLAGSHIP, DATA_PROJECTS, MISC_PROJECTS, SKILLS, GITHUB }) {
  const all = [...FLAGSHIP, ...DATA_PROJECTS, ...MISC_PROJECTS];

  // The page is complete without JavaScript: the table shows every answer. main.js turns it into a test.
  const test = () => {
    const T = HOME.test, sum = (k) => T.reduce((n, c) => n + c[k], 0);
    const who = [["rules", "Rules"], ["sup", "Nemotron Super"], ["ultra", "Nemotron Ultra"]];
    return `<table role="table"><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">A permission to spend your money</th><th role="columnheader" scope="col" class="you"><span class="js-only">You</span><span class="no-js">Right answer</span></th>${who.map(([, l]) => `<th role="columnheader" scope="col">${l}</th>`).join("")}</tr></thead>
<tbody role="rowgroup">${T.map((c) => `<tr role="row" data-a="${c.a}" data-why="${esc(c.why)}"><th role="rowheader" scope="row">${c.q}</th><td role="cell" class="you"><span class="no-js">${ANSWERS[c.a]}</span><span class="pick js-only" role="group" aria-label="${esc(c.q)}">${Object.entries(ANSWERS).map(([k, l]) => `<button type="button" data-k="${k}">${l}</button>`).join("")}</span></td>${who.map(([k, l]) => `<td role="cell" class="res" data-who="${k}" data-l="${l}"${c[k] ? "" : ' data-wrong'}><span>${c[k] ? "Right" : "Wrong"}${k === "sup" && c.late ? "*" : ""}</span></td>`).join("")}</tr>`).join("")}</tbody>
<tfoot role="rowgroup"><tr role="row"><th role="rowheader" scope="row">Right, out of ${T.length}</th><td role="cell" class="you" data-l="You"><b id="score">–</b></td>${who.map(([k, l]) => `<td role="cell" data-l="${l}"><b>${sum(k)}</b></td>`).join("")}</tr></tfoot></table>`;
  };

  const gaia = () => {
    const o = HOME.oss, pr = (n) => a(`https://github.com/amd/gaia/pull/${n}`, `#${n}`);
    return `<ul class="prs">${o.changes.map((t, i) => `<li>${t.replace(/\.$/, "")} ${pr(o.changePrs[i])}</li>`).join("")}<li>Two documentation fixes ${o.merged.filter((n) => !o.changePrs.includes(n)).map(pr).join(" ")}</li></ul>`;
  };

  // Every other build, then smaller open-source work, in one list.
  const list = () => {
    const builds = HOME.more.filter((m) => !["BLOWUP", "Agon"].includes(m.name)).map((m) => {
      const p = m.id ? all.find((x) => x.id === m.id) : null, links = p?.links || [];
      return [m.name || p.name.split(" | ")[0], m.plain.replace(/\.$/, "").replace(/^Team build: r/, "R"), m.tag || (m.id === "mcp-devops-hub" ? "Team build" : p?.kind === "mcp-server" ? "MCP server" : ""), m.href || (links.find((l) => /live|demo|try|open/i.test(l.label)) || links[0]).href];
    });
    const row = ([n, d, t, h]) => `<li>${a(h, `<b>${n}</b><span>${d}</span><em>${t}</em>`)}</li>`;
    return `<ul class="rows">${builds.map(row).join("")}</ul><h3>Smaller open-source work</h3><ul class="rows">${HOME.oss.others.map((x) => row([x.name, x.text, x.count, x.href])).join("")}</ul>
<p class="note">${fmt(GITHUB.yearContributions)} contributions on ${a("https://github.com/eshitakundu", "GitHub")} in the last year.</p>`;
  };

  const about = () => {
    const b = HOME.background, find = (re) => b.find((x) => re.test(x.title));
    const line = (when, x, title = x.title, text = x.text) => `<li><span>${when}</span><p><b>${title}</b> ${text} ${/resume/.test(x.href) ? "" : a(x.href, "Proof")}</p></li>`;
    return `<ul class="dated">${[
      line("2022 to 2026", find(/B\.Tech/), "B.Tech in Computer Science.", "Sister Nivedita University, Kolkata. CGPA 8.80 out of 10."),
      line("Sep to Nov 2024", find(/Automation/), "Automation developer and business analyst.", "An industry program with Federation University Australia. The bots I built saved a team over 10 hours a week."),
      line("2024", find(/BRICS/), "Second prize, BRICS Skills Competition,", "data analysis and visualization. International final in China; I competed remotely."),
      line("2026", find(/Solana/), "2nd of 102, MagicBlock Solana Blitz v10,", "with BLOWUP."),
      line("2026", find(/Kaggle/), "Top 14%, Kaggle Gemma 4 Developer Agent.", "972nd of 7,142."),
      line("2026", find(/Unvibe/), "88th, UnvibeCode Engineering Challenge,", "for open-source contribution."),
      line("2026", find(/Top 50/), "Top 50 learner,", "Federation University Australia.")].join("")}</ul>
<dl class="skills">${Object.entries(SKILLS).map(([k, v]) => `<div><dt>${k}</dt><dd>${v.join(", ")}</dd></div>`).join("")}</dl>`;
  };
  return { test: test(), gaia: gaia(), list: list(), about: about() };
}
