import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { check, explain } from "../js/check.js";
import { presetAnswer } from "../functions/api/ask.js";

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
test("the right words in the wrong order are dropped", () => {
  const r = check("adversarial evals runs TraceIntel", source);
  assert.equal(r.verdict, "dropped");
  assert.match(explain(r), /not in that order/);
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
