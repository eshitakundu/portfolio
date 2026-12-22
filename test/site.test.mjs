import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { presetAnswer, runAgent } from "../functions/api/ask.js";
import { ground } from "../lib/ground.js";

test("the eight-case table matches TraceIntel's published results", () => {
  const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const body = html.match(/<tbody.*?<\/tbody>/s)[0].split("<tr").slice(1);
  assert.equal(body.length, 8);
  const right = (k) => body.filter((r) => new RegExp(`data-who="${k}"[^>]*><span>Right`).test(r)).length;
  assert.deepEqual([right("rules"), right("sup"), right("ultra")], [8, 7, 2]);
  assert.deepEqual(body.map((r) => r.match(/data-a="(\w+)"/)[1]), ["revoke", "revoke", "revoke", "leave", "check", "revoke", "leave", "revoke"]);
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
  for (const f of [/86%/, /61\s+(offline )?(evals|test cases)/, /100\+|over 100/, /8\.80/, /Second prize, BRICS/, /972nd of 7,142/]) { assert.match(home, f); assert.match(cv, f); }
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
