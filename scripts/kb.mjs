// Builds lib/kb.js (the agent's only knowledge) from the page's own data.
export function buildKB(ctx) {
  const { PROJECTS, HOME, FLAGSHIP, DATA_PROJECTS, MISC_PROJECTS, SOURCES, EDUCATION, EXPERIENCE, ACHIEVEMENTS, CONTACT, SKILLS, GITHUB } = ctx;
  const all = [...FLAGSHIP, ...DATA_PROJECTS, ...MISC_PROJECTS];
  const strip = (s = "") => String(s).replace(/<[^>]+>/g, "");
  const projects = [];
  const o = HOME.oss, merged = GITHUB.external.find((x) => x.repo === "amd/gaia").prs, gaia = { results: [`${merged.length} merged pull requests`, ...(o.open.length ? [`${o.open.length} in review`] : [])], details: ` ${o.changes.join(" ")}`, text: "open source mcp model context protocol client connectors agents framework pull requests" };
  for (const p of PROJECTS) {
    const more = p.id === "gaia" ? gaia : { results: [], details: "", text: "" };
    const details = `${p.lead} ${p.facts.map(([t, d]) => `${t}: ${d}`).join(" ")}${more.details}`;
    projects.push({ id: p.id, name: p.name, flagship: true, status: p.status, plain: p.line, stack: p.stack.split(", "), details, results: more.results,
      links: p.links.map(([label, href]) => ({ label: `${p.name}: ${label}`, href })), text: [p.name, p.line, p.stack, details, more.text].join(" ").toLowerCase() });
  }
  for (const m of HOME.more) {
    const p = m.id ? all.find((x) => x.id === m.id) : { links: [{ label: "Open", href: m.href }], tags: [] };
    const name = m.name || p.name.split(" | ")[0];
    const desc = strip(p.desc || "") + (m.tag ? ` Built at ${m.tag}.` : "");
    projects.push({ id: m.id || name.toLowerCase().replace(/\s+/g, "-"), name, flagship: false, kind: p.kind || "", stack: p.tags || [], plain: m.plain, details: desc, results: [], links: (p.links || []).slice(0, 2).map((l) => ({ label: `${name}: ${l.label}`, href: l.href })),
      text: [name, m.plain, desc, m.tag || "", "hackathon".repeat(m.tag ? 1 : 0), ...(p.tags || [])].join(" ").toLowerCase() });
  }
  const oss = { gaia: { what: o.plain, merged_changes: o.changes, merged_prs: merged.map((n) => `amd/gaia#${n}`), open_prs: o.open.map((p) => `amd/gaia#${p.n}: ${p.text}`) },
    others: o.others.map((x) => `${x.name}: ${x.count}, ${x.text}`), merged_total: GITHUB.external.reduce((n, x) => n + x.merged, 0) };
  const background = { skills: SKILLS, location: "Kolkata, India", wants: "Full-time AI engineering roles (agents, tool use, MCP). Remote, or relocating in India or abroad.",
    education: EDUCATION.map((e) => `${e.degree}, ${e.school}, ${e.dates}, ${e.meta}`),
    experience: EXPERIENCE.map((e) => `${e.role} at ${e.org}, ${e.dates}. ${e.bullets.join(" ")}`),
    awards: [...ACHIEVEMENTS.map((a) => `${a.title} (${a.org})`), ...HOME.background.filter((b) => ["Award", "Result", "Credential"].includes(b.k) && !ACHIEVEMENTS.some((x) => x.title.includes(b.title.split(",")[0]))).map((b) => `${b.title}: ${b.text}`)],
    contact: { email: CONTACT.email, linkedin: CONTACT.linkedin, github: CONTACT.github, resume: "https://eshita.dev/assets/Eshita_Kundu_Resume.pdf" } };
  return { projects, oss, background,
    ossLinks: [{ label: "GAIA pull requests", href: SOURCES.find((s) => s.n === 4).href }],
    backgroundLinks: [{ label: "Résumé", href: "/assets/Eshita_Kundu_Resume.pdf" }, { label: "LinkedIn", href: CONTACT.linkedin }] };
}
