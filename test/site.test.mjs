import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { check, explain } from "../js/check.js";
import { presetAnswer, runAgent } from "../functions/api/ask.js";
import { ground } from "../lib/ground.js";

const source = "TraceIntel runs 41 offline evals in CI, 6 of them adversarial. BLOWUP placed 2nd out of 102 projects.";
const struck = (r) => r.words.filter((x) => !x.ok).map((x) => x.w);

test("a verbatim claim is kept, whatever its case, spacing or end punctuation", () => {
  assert.equal(check("traceintel  runs 41 offline evals in CI.", source).verdict, "kept");
});
test("a changed number is dropped and is the only word struck", () => {
  const r = check("TraceIntel runs 500 offline evals in CI", source);
  assert.equal(r.verdict, "dropped");
  assert.deepEqual(struck(r), ["500"]);
  assert.equal(explain(r), "“500” isn't in the source.");
});
test("part of a number does not count as a match", () => {
  assert.equal(check("BLOWUP placed 2nd out of 10 projects", source).verdict, "dropped");
});
test("splices, signs and symbols can't sneak a false claim through", () => {
  for (const c of ["6 of them adversarial BLOWUP placed 2nd", "of them adversarial. BLOWUP placed 2nd out of 102 projects", "TraceIntel runs -41 offline evals in CI", "TraceIntel runs $41 offline evals in CI", "TraceIntel runs >41 offline evals", "TraceIntel runs ≠ 41 offline evals in CI", "TraceIntel runs 41% offline evals in CI", "TraceIntel runs ~41 offline evals", "TraceIntel runs 41+ offline evals"])
    assert.equal(check(c, source).verdict, "dropped", c);
});
test("quote marks and curly apostrophes around a true quote don't matter", () => {
  assert.equal(check("“TraceIntel runs 41 offline evals in CI, 6 of them adversarial.”", source).verdict, "kept");
});
test("the right words in the wrong order are dropped", () => {
  const r = check("adversarial evals runs TraceIntel", source);
  assert.equal(r.verdict, "dropped");
  assert.match(explain(r), /no single sentence/);
});
test("empty, tiny and markup input never pass", () => {
  for (const c of ["", "41 offline", "<img src=x> 41 offline evals"]) assert.notEqual(check(c, source).verdict, "kept");
});
test("the agent's four suggested questions all have a fixed answer", () => {
  const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const qs = [...html.match(/class="ask-idle">.*?<\/div>/s)[0].matchAll(/<button type="button">(.*?)<\/button>/g)].map((m) => m[1]);
  assert.equal(qs.length, 4);
  for (const q of qs) assert.ok(presetAnswer(q)?.answer, q);
});
test("the MCP answer names her MCP servers and not the DevOps hub", () => {
  const { answer } = presetAnswer("Has she worked with MCP?");
  for (const n of ["Study Buddy", "GitHub Ranker", "Flowchart", "Hacker News", "Agon", "TraceIntel"]) assert.ok(answer.includes(n), n);
  assert.ok(!/DevOps/i.test(answer));
});

// A stand-in model: calls get_background, then says whatever the test gives it.
const model = (...lines) => { let n = 0; return async () => (n++ === 0 ? { text: "", calls: [{ name: "get_background", args: {} }] } : { text: lines[Math.min(n - 2, lines.length - 1)], calls: [] }); };
const LIE = "Eshita spent 6 years at Google and holds a PhD from Stanford.", TRUE = "She studied at Sister Nivedita University with a CGPA of 8.80 and knows Python and FastAPI.";
test("the agent never returns an invented employer, degree or number", async () => {
  const r = await runAgent({}, "Where has she worked?", model(LIE));
  assert.equal(r.check.status, "fallback");
  assert.doesNotMatch(r.answer, /Google|PhD|Stanford|\b6\b/);
});
test("the agent gets one repair, and a grounded answer passes untouched", async () => {
  assert.deepEqual([(await runAgent({}, "Where did she study?", model(LIE, TRUE))).check.status, (await runAgent({}, "Where did she study?", model(TRUE))).check.status], ["repaired", "passed"]);
  assert.equal((await runAgent({}, "Where did she study?", model(TRUE))).answer, TRUE);
});
test("the agent may deny something it was asked about, but not confirm it", () => {
  assert.ok(ground("I have no record of her working at Google.", "[]", "Did she work at Google?").ok);
  assert.ok(!ground("Yes, she worked at Google.", "[]", "Did she work at Google?").ok);
  for (const n of ["five", "ten", "10"]) assert.ok(!ground(`She has ${n} years of experience.`, "CGPA 8.80 out of 10, 5 servers").ok);
});
test("page and résumé agree on the facts they share", () => {
  const [home, cv] = ["index.html", "resume.html"].map((f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8").replace(/<[^>]+>/g, "").replace(/\s+/g, " "));
  for (const f of [/86%/, /41\s+(offline )?evals|41\s+offline evals/, /100\+/, /8\.80/, /Second prize, BRICS-FS-36/, /972nd of 7,142/, /recorded demo/i, /81 to 49/]) { assert.match(home, f); assert.match(cv, f); }
  for (const t of [home, cv]) assert.doesNotMatch(t, /2nd place, BRICS|2nd Place, BRICS/i);
});
test("pages only reference files, and in-page links only ids, that exist", () => {
  for (const page of ["index.html", "resume.html", "404.html"]) {
    const html = fs.readFileSync(new URL("../" + page, import.meta.url), "utf8");
    for (const [, ref] of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)) {
      if (ref.startsWith("#")) { assert.ok(html.includes(`id="${ref.slice(1)}"`), `${page}: ${ref}`); continue; }
      if (/^(https?:|mailto:)/.test(ref) || ref === "/" || ref === "/resume") continue;
      assert.ok(fs.existsSync(new URL("../" + ref.replace(/^\//, ""), import.meta.url)), `${page}: ${ref}`);
    }
  }
});
