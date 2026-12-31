import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { presetAnswer, runAgent } from "../functions/api/ask.js";
import { ground } from "../lib/ground.js";
import { KB } from "../lib/kb.js";

const text = (html) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

const read = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");

test("every project reads in full without JavaScript, and has its footage", () => {
  const html = read("index.html"), ids = ["errand", "gaia", "traceintel", "devpulse", "blowup", "agon", "aris"];
  const pages = html.split('<article class="p w" id="').slice(1), rows = html.match(/<ol id="list".*?<\/ol>/s)[0];
  assert.deepEqual(pages.map((p) => p.match(/^\w+/)[0]), ids);
  const work = html.match(/<section id="work".*?<\/section>/s)[0]; assert.equal(work.split('class="proof">').length, ids.length + 1);
  pages.forEach((p, i) => {
    assert.ok(rows.includes(`class="row" href="#${ids[i]}"`), ids[i]);
    assert.ok(p.includes(`class="next" href="#${ids[(i + 1) % ids.length]}"`), ids[i]);
    assert.match(p, /class="lead">[^<]{60,}/); assert.ok(p.split("<dt>").length > 3, ids[i]); assert.match(p, /class="btn main" href="https:/);
    for (const f of ["mp4", "webp"]) assert.ok(fs.existsSync(new URL(`../assets/media/${ids[i]}.${f}`, import.meta.url)), ids[i]);
  });
});
test("the headline numbers keep their limits beside them", () => {
  const page = (id) => text(read("index.html").match(new RegExp(`<article class="p w" id="${id}".*?</article>`, "s"))[0]);
  for (const f of [/3 of 3 runs\. With Errand, in 0 of 3/, /small tests on pretend tools/, /Of 124 everyday office requests, 70 went through/, /after I had tuned it on them/, /50 known attacks still work/]) assert.match(page("errand"), f);
  for (const f of [/15 tools added 1,681 tokens/, /which is 229/, /doesn’t switch on by default/, /all 15 load and the total is 1,800/, /animation I made/]) assert.match(page("gaia"), f);
  assert.match(page("traceintel"), /all 16 correctly\. I wrote those cases myself/);
  assert.match(page("blowup"), /72% fell to 45%\. The bots can’t tell me/);
  assert.match(page("aris"), /server is offline.*four are samples/);
});
test("NeuraSeek never appears", () => {
  for (const f of ["index.html", "resume.html", "lib/kb.js"]) assert.doesNotMatch(read(f), /neuraseek/i);
});
test("the agent's four suggested questions all have a fixed answer", () => {
  const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const qs = [...html.match(/class="qs">.*?<\/div>/s)[0].matchAll(/<button type="button">(.*?)<\/button>/g)].map((m) => m[1]);
  assert.equal(qs.length, 4);
  for (const q of qs) assert.ok(presetAnswer(q)?.answer, q);
});
test("the MCP answer names her MCP servers and not the DevOps hub", () => {
  const { answer } = presetAnswer("Has Eshita worked with MCP?");
  for (const n of ["Study Buddy", "GitHub Ranker", "Flowchart", "Hacker News", "API Key", "5 standalone", "TraceIntel", "Errand"]) assert.ok(answer.includes(n), n);
  assert.ok(!/DevOps/i.test(answer));
});

test("the agent knows every project on the page, and what Errand can't do", () => {
  const { answer } = presetAnswer("What has Eshita built?");
  for (const n of ["Errand", "TraceIntel", "DevPulse", "ARIS", "BLOWUP", "Agon", "AMD GAIA"]) assert.ok(answer.includes(n), n);
  const errand = KB.projects.find((p) => p.id === "errand"); assert.match(errand.details, /50 known attacks still work/);
  assert.ok(errand.links.length && KB.projects.filter((p) => p.flagship).length === 7);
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
  for (const f of [/1,681/, /229/, /473/, /8\.80/, /50 known (attacks|ways)/, /Second prize, BRICS/, /971st of 7,139/]) { assert.match(home, f); assert.match(cv, f); }
  for (const t of [home, cv]) assert.doesNotMatch(t, /2nd place, BRICS|2nd Place, BRICS/i);
});
test("the PDF résumé's source agrees with the web résumé", () => {
  const cv = text(fs.readFileSync(new URL("../resume.html", import.meta.url), "utf8"));
  const tex = fs.readFileSync(new URL("../resume/Eshita_Kundu_Resume.tex", import.meta.url), "utf8").replace(/\\textbf\{([^{}]*)\}/g, "$1").replace(/\\/g, "");
  for (const f of [/from 1,681 to 229 tokens/, /12 merged/, /1 got through when the attack came after the user's task and 5 when it came before\. A plain tool allowlist let 68 through/, /I tuned on those tasks, so 32 is likely optimistic/, /plain rules got 8 right and the best model setup 7/, /19 reports/]) assert.match(cv, f);
  for (const f of [/1,681 to 229/, /12 merged/, /1 to 5 succeeded, depending on attack placement, against 68 with a static allowlist/, /32 of 60 legitimate tasks completed, against 41, after tuning on this benchmark/, /19 reports/]) assert.match(tex, f);
  assert.doesNotMatch(tex, /\+?91 ?7\d{9}|tel:/); // the public copy carries no phone number
});
test("pages only reference files, and in-page links only ids, that exist", () => {
  for (const page of ["index.html", "resume.html", "404.html"]) {
    const html = fs.readFileSync(new URL("../" + page, import.meta.url), "utf8");
    for (const [, ref] of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)) {
      if (ref === "#") continue; // back to the list of projects
      if (ref.startsWith("#")) { assert.ok(html.includes(`id="${ref.slice(1)}"`), `${page}: ${ref}`); continue; }
      if (/^(https?:|mailto:)/.test(ref) || ref === "/" || ref === "/resume") continue;
      assert.ok(fs.existsSync(new URL("../" + ref.replace(/^\//, ""), import.meta.url)), `${page}: ${ref}`);
    }
  }
});
test("claims that lost their source stay out", () => {
  for (const f of ["index.html", "resume.html", "resume/Eshita_Kundu_Resume.tex", "lib/kb.js"]) assert.doesNotMatch(read(f), /100\+? (registered )?accounts|microseconds|co-designed/i, f);
  for (const f of ["index.html", "resume.html", "resume/Eshita_Kundu_Resume.tex"]) assert.match(read(f), /simulat/i, f); // the UiPath savings were in a simulated task
});
