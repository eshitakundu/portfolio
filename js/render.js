// Turns data.js into the home page's HTML. Build-time only: scripts/build.mjs runs it
// and writes the result into index.html, so visitors never download the data or this file.
import { check, explain, tokens } from "./check.js";

const esc = (s) => String(s).replace(/&(?![a-z#0-9]+;)/gi, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const ext = (h) => (/^https?:/.test(h) ? ' target="_blank" rel="noreferrer"' : "");
const a = (href, label, cls = "") => `<a${cls ? ` class="${cls}"` : ""} href="${esc(href)}"${ext(href)}>${label}</a>`;
const fmt = (n) => n.toLocaleString("en-US");
const drivePreview = (h) => (h.includes("drive.google.com/file/d/") ? h.replace(/\/view.*$/, "/preview") : h);
const FLAGSHIPS = ["traceintel", "devpulse", "aris"];

export function renderAll({ CASES, HOME, FLAGSHIP, DATA_PROJECTS, MISC_PROJECTS, SOURCES, SKILLS, GITHUB }) {
  const src = (n) => SOURCES.find((s) => s.n === n);
  const projects = [...FLAGSHIP, ...DATA_PROJECTS, ...MISC_PROJECTS];
  const ev = (id, i) => CASES.find((c) => c.id === id).evidence[i][0];

  const proof = () => `<ul class="proof">${HOME.trace.map((t) => `<li>${a(t.href, `<b>${t.value}</b><span>${esc(t.label)}</span>`)}</li>`).join("")}</ul>`;

  // The checker's source text is assembled from the same facts the page shows below it.
  const source = [
    `Eshita has ${HOME.oss.merged.length} pull requests merged into AMD GAIA.`,
    "Her on-demand tool loading cut first-turn tool token overhead by 86% in a 15-tool benchmark.",
    `TraceIntel runs ${ev("traceintel", 0)} offline evals in CI, 6 of them adversarial.`,
    `DevPulse published ${ev("devpulse", 0)} quoted points in a live run over 20 tools.`,
    "BLOWUP placed 2nd out of 102 projects."
  ].join(" ");
  const examples = [
    ["Changed number", "TraceIntel runs 500 offline evals in CI"],
    ["True claim", `Eshita has ${HOME.oss.merged.length} pull requests merged into AMD GAIA`],
    ["Paraphrase", "BLOWUP placed second out of 102 projects"],
    ["Invented", "TraceIntel is never wrong"]
  ];
  const checker = () => {
    const first = examples[0][1], r = check(first, source);
    return `<div class="checker" id="checker" data-verdict="${r.verdict}">
<div class="ck-source"><h3>The source</h3><p id="ckSource">${tokens(source).map((w, i) => (r.hits.includes(i) ? `<span class="hit">${w}</span>` : `<span>${w}</span>`)).join(" ")}</p></div>
<div class="ck-claim"><label for="ckInput">The claim. Edit it.</label><textarea id="ckInput" rows="2" maxlength="160" spellcheck="false">${first}</textarea>
<div class="ck-out"><p class="ck-words" id="ckWords" aria-hidden="true">${r.words.map((x) => (x.ok ? `<span>${x.w}</span>` : `<s>${x.w}</s>`)).join(" ")}</p><p class="ck-verdict" id="ckVerdict" role="status"><b>Dropped</b> <span>${explain(r)}</span></p></div>
<div class="ck-try">${examples.map(([l, t], i) => `<button type="button" data-claim="${esc(t)}" aria-pressed="${i === 0}">${l}</button>`).join("")}</div></div></div>`;
  };

  const media = (c) => {
    const m = c.media, still = `assets/work/${c.id}.webp`;
    return `<figure class="shot">${m.video
      ? `<video muted loop playsinline preload="none" poster="${still}" aria-label="${esc(m.alt)}" width="1120" height="630"><source src="${m.video}" type="video/mp4"></video><button class="pause" type="button" aria-label="Pause the ${c.name} clip">Pause</button>`
      : `<img src="${still}" alt="${esc(m.alt)}" loading="lazy" width="1120" height="630">`}</figure>`;
  };
  const cases = () => FLAGSHIPS.map((id) => {
    const c = CASES.find((x) => x.id === id), h = HOME.work[id];
    const live = c.links.find((l) => l.primary), code = c.links.find((l) => l.label === "Code"), demo = c.links.find((l) => /demo/i.test(l.label));
    return `<article class="case band case-${id}" id="project-${id}"><div class="wrap">
<div class="case-top">${media(c)}
<div class="case-copy"><h3>${c.name}</h3><p class="state">${h.status ? "Recorded demo" : `Live at ${c.host}`}</p>
<p class="lead">${h.plain}</p><p class="stack">${c.tags.join(", ")}</p><p class="why">${h.problem}</p>
<div class="actions">${a(live.href, h.status ? "See saved reports" : "Try it live", "btn primary")}${demo ? `<button class="btn" type="button" data-video="${drivePreview(demo.href)}" data-title="${esc(c.name)} demo">Watch ${h.demo} demo</button>` : ""}${a(code.href, "Code", "btn")}</div></div></div>
${h.show.length ? `<ul class="evidence">${h.show.map((i) => c.evidence[i]).map(([n, t, s]) => `<li>${a(src(s).href, `<b>${n}</b> <span>${t}</span>`)}</li>`).join("")}</ul>` : ""}
<details class="how" open><summary>How it works</summary><ol class="path" aria-label="Which steps the model does and which steps code does">${h.steps.map(([who, t]) => `<li class="by-${who}"><b>${who === "model" ? "Model" : "Code"}</b><span>${t}</span></li>`).join("")}</ol>
<p class="built">${h.built} ${a(src(h.builtSource).href, "Read more")}</p></details>
</div></article>`;
  }).join("");

  const oss = () => {
    const o = HOME.oss, pr = (n) => a(`https://github.com/amd/gaia/pull/${n}`, `#${n}`);
    return `<div class="oss-lead"><div><p class="lead">${o.plain}</p><p>${a("https://github.com/amd/gaia/pull/8535", "Read the benchmark and pull request")}</p></div>
<figure class="bars"><div><span>Every tool loaded</span><b>100%</b><i style="width:100%"></i></div><div class="after"><span>Loaded on demand</span><b>14%</b><i style="width:14%"></i></div><figcaption>First-turn tool token overhead, 15-tool web-profile benchmark</figcaption></figure></div>
<div class="oss-body"><div><h3>${o.merged.length} pull requests merged into AMD GAIA</h3><ul class="changes">${o.changes.map((t, i) => `<li>${t.replace(/\.$/, "")} ${pr(o.changePrs[i])}</li>`).join("")}${o.open.map((p) => `<li>In review: ${p.text} ${pr(p.n)}</li>`).join("")}</ul><p class="prs">Plus ${o.merged.length - o.changePrs.length} documentation fixes: ${o.merged.filter((n) => !o.changePrs.includes(n)).map(pr).join(" ")}</p>
<p class="prs">Credited in ${["v0.27.1", "v0.27.0", "v0.25.4"].map((v) => a(`https://github.com/amd/gaia/releases/tag/${v}#contributors`, v)).join(" ")}</p></div>
<div><h3>Elsewhere</h3><ul class="rows">${o.others.map((x) => `<li>${a(x.href, `<b>${x.name}</b><span>${x.text}</span><em>${x.count}</em>`)}</li>`).join("")}</ul></div></div>`;
  };

  const github = () => {
    const g = GITHUB, lvl = (n) => (n === 0 ? 0 : n < 4 ? 1 : n < 10 ? 2 : n < 25 ? 3 : 4);
    const first = new Date(g.days[0][0] + "T00:00:00Z").getUTCDay(), col = (i) => Math.floor((i + first) / 7);
    const cells = '<i class="pad"></i>'.repeat(first) + g.days.map(([d, n], i) => `<i class="l${lvl(n)}" style="--c:${col(i)}" title="${n} on ${d}"></i>`).join("");
    const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    let last = -1;
    const months = g.days.map(([d], i) => { const m = +d.slice(5, 7); if (m === last || +d.slice(8) > 7) return ""; last = m; return `<span style="grid-column:${col(i) + 1}">${names[m - 1]}</span>`; }).join("");
    return `<div class="gh-head"><h3>${fmt(g.yearContributions)} contributions in the last year</h3><p>${g.activeDays} active days, ${g.publicRepos} public repositories. Updated ${g.fetched} from ${a("https://github.com/eshitakundu", "github.com/eshitakundu")}</p></div>
<div class="gh-scroll" tabindex="0" role="group" aria-label="Contribution calendar"><div class="gh-months" aria-hidden="true">${months}</div><div class="gh-cal" role="img" aria-label="${fmt(g.yearContributions)} GitHub contributions on ${g.activeDays} days in the last year">${cells}</div></div>`;
  };

  const team = () => `<div class="band blush"><div class="wrap team">${HOME.team.map((t) => `<article><p class="figure"><b>${t.figure}</b> ${t.unit}</p><h3>${t.name}</h3><p class="at">Team build, ${t.at}</p><p>${t.role}</p><p class="team-links">${t.links.map(([l, h]) => a(h, l)).join(" ")}</p></article>`).join("")}</div></div>`;
  const skills = () => `<dl class="skills">${Object.entries(SKILLS).map(([k, v]) => `<div><dt>${k}</dt><dd>${v.join(", ")}</dd></div>`).join("")}</dl>`;

  const more = () => {
    const all = HOME.more.filter((m) => !HOME.team.some((t) => t.name === m.name)).map((m) => {
      const p = m.id ? projects.find((x) => x.id === m.id) || CASES.find((x) => x.id === m.id) : null;
      const href = m.href || (p.links.find((l) => /live|site/i.test(l.label)) || p.links[0]).href;
      return { name: m.name || p.name.split(" | ")[0], plain: m.plain, tag: m.tag || (m.id === "mcp-devops-hub" ? "Team build" : ""), href, live: !/github\.com/.test(href), mcp: p?.kind === "mcp-server" };
    });
    const groups = [["hackathon and team builds", all.filter((e) => e.tag)], ["MCP servers", all.filter((e) => e.mcp)], ["agents and tools", all.filter((e) => !e.tag && !e.mcp)]];
    return groups.map(([t, xs], i) => `<details class="group"${i < 2 ? " open" : ""}><summary>${xs.length} ${t}</summary><ul class="rows">${xs.map((e) => `<li>${a(e.href, `<b>${e.name}</b><em>${e.live ? "Live" : "Code"}</em>${e.tag ? `<small>${esc(e.tag)}</small>` : ""}<span>${e.plain}</span>`)}</li>`).join("")}</ul></details>`).join("")
      + `<p class="after-rows">${a("https://github.com/eshitakundu?tab=repositories", "All projects on GitHub")}</p>`;
  };

  const background = () => {
    const B = (t) => HOME.background.find((b) => b.title.includes(t)), K = (k) => HOME.background.find((b) => b.k === k);
    const brics = B("BRICS"), exp = K("Experience"), edu = K("Education");
    const awards = [
      [B("Solana Blitz"), "2nd", "of 102 projects, MagicBlock Solana Blitz v10, for BLOWUP"],
      [B("Kaggle"), "Top 14%", "972nd of 7,142 in Kaggle's Gemma 4 Developer Agent, with an offline coding agent that checks its own fixes"],
      [B("Top 100"), "88th", "Top 100, UnvibeCode Engineering Challenge (Alphashots.ai), for open-source contribution"],
      [B("Top 50"), "Top 50", "Learner award, Federation University Australia"]
    ];
    return `<div class="brics">${a(brics.href, `<img src="assets/experiences/BRICS_winning.webp" alt="The stage screen at the BRICS-FS-36 final in China listing Eshita Kundu, Sister Nivedita University, under Second prize" loading="lazy" width="900" height="574">`)}
<div><h3>Second prize, <span class="nb">BRICS-FS-36</span> Data Analysis and Visualization</h3><p>${brics.text}</p><p>${a(brics.href, "See the certificate")}</p></div></div>
<ul class="awards">${awards.map(([b, n, t]) => `<li>${a(b.href, `<b>${n}</b><span>${t}</span>`)}</li>`).join("")}</ul>
<div class="cv-pair"><div><h3>${exp.title}</h3><p>${exp.text}</p><p>${a(exp.href, "See the certificate")}</p></div><div><h3>${edu.title}</h3><p>${edu.text}</p><p>${a(edu.href, "Read the full résumé")}</p></div>
<div><h3>Credentials</h3><ul>${HOME.background.filter((b) => b.k === "Credential").map((b) => `<li>${a(b.href, b.title)}</li>`).join("")}</ul></div></div>`;
  };

  return { proof: proof(), "checker-block": checker(), cases: cases(), team: team(), skills: skills(), oss: oss(), "github-block": github(), "more-list": more(), "background-list": background() };
}
