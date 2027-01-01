// Builds lib/kb.js (the agent's only knowledge) from the page's own data.
export function buildKB({ PROJECTS, OSS, MORE, EDUCATION, EXPERIENCE, AWARDS, CONTACT, SKILLS, GITHUB }) {
  const projects = [], { prs: merged, href: gaiaPRs } = GITHUB.external.find((x) => x.repo === "amd/gaia");
  const gaia = { results: [`${merged.length} merged pull requests`, ...(OSS.open.length ? [`${OSS.open.length} in review`] : [])], details: ` ${OSS.changes.join(" ")}`, text: "open source mcp model context protocol client connectors agents framework pull requests" };
  for (const p of PROJECTS) {
    const more = p.id === "gaia" ? gaia : { results: [], details: "", text: "" };
    const details = `${p.lead} ${p.facts.map(([t, d]) => `${t}: ${d}`).join(" ")}${more.details}`;
    projects.push({ id: p.id, name: p.name, flagship: true, status: p.status, plain: p.line, stack: p.stack.split(", "), details, results: more.results,
      links: p.links.map(([label, href]) => ({ label: `${p.name}: ${label}`, href })), text: [p.name, p.line, p.stack, details, more.text].join(" ").toLowerCase() });
  }
  for (const { name, tag, plain, tags = [], ...m } of MORE) {
    const details = (m.desc || "") + (tag ? ` Built at ${tag}.` : "");
    projects.push({ id: m.id || name.toLowerCase().replace(/\s+/g, "-"), name, flagship: false, kind: m.kind || "", stack: tags, plain, details, results: [], links: m.links.map(([label, href]) => ({ label: `${name}: ${label}`, href })),
      text: [name, plain, details, tag || "", tag ? "hackathon" : "", ...tags].join(" ").toLowerCase() });
  }
  const oss = { gaia: { what: OSS.plain, merged_changes: OSS.changes, merged_prs: merged.map((n) => `amd/gaia#${n}`), open_prs: OSS.open.map((p) => `amd/gaia#${p.n}: ${p.text}`) },
    others: OSS.others.map((x) => `${x.name}: ${x.count}, ${x.text}`), merged_total: GITHUB.external.reduce((n, x) => n + x.merged, 0) };
  const background = { skills: SKILLS, location: "Kolkata, India", wants: "Full-time AI engineering roles (agents, tool use, MCP). Remote, or relocating in India or abroad.",
    education: EDUCATION.map((e) => `${e.degree}, ${e.school}, ${e.dates}, ${e.meta}`),
    experience: EXPERIENCE.map((e) => `${e.role} at ${e.org}, ${e.dates}. ${e.bullets.join(" ")}`),
    awards: AWARDS,
    contact: { email: CONTACT.email, linkedin: CONTACT.linkedin, github: CONTACT.github, resume: "https://eshita.dev/assets/Eshita_Kundu_Resume.pdf" } };
  return { projects, oss, background,
    ossLinks: [{ label: "GAIA pull requests", href: gaiaPRs }],
    backgroundLinks: [{ label: "Résumé", href: "/assets/Eshita_Kundu_Resume.pdf" }, { label: "LinkedIn", href: CONTACT.linkedin }] };
}
