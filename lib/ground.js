// The agent's grounding check: every name and number in an answer must appear in what
// its tools returned. Pure code, so it is tested without a model (test/site.test.mjs).
// It checks names and numbers only; it can't judge whether a sentence is a fair summary.
const norm = (s) => String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/'s?$/, "");
const words = (s) => String(s).match(/[\p{L}\p{N}][\p{L}\p{N}+#'’]*/gu) || [];
const numbers = (s) => (String(s).match(/\d+(?:[.,]\d+)*/g) || []).map((n) => n.replace(/,(?=\d{3})/g, ""));
const SPELLED = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };

// Capitalised words that are not claims: pronouns and ordinary sentence openers.
const PLAIN = new Set(("eshita kundu i she her hers they you your it its he we ai llm llms ml mcp yes no not the a an this that these those there here " +
  "in on at for from to with as by of and but or so if when while where what which who how also both all some most many several other others one two three four five six " +
  "she's you'll i'm i'd additionally overall however unfortunately currently recently please based since through using among beyond besides another each " +
  "possibly probably likely potentially specifically notably recent previously then after before did does is was has have are can could would may might only just according outside inside during projects project experience education email contact résumé resume cv open her's").split(" "));

export function ground(answer, evidence, question = "") {
  const text = String(answer), pool = String(evidence);
  const have = new Set(words(pool).map(norm)), nums = new Set(numbers(pool)), asked = new Set(words(question).map(norm));
  const bad = new Set(); let checked = 0;
  for (const n of numbers(text)) { checked++; if (!nums.has(n)) bad.add(n); }
  // "ten years" needs those years in the evidence, not just a 10 from somewhere else.
  const spans = (t) => [...t.matchAll(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\+?[\s-]+(year|month)s?\b/gi)]
    .map(([all, n, unit]) => [all, `${SPELLED[n.toLowerCase()] || n} ${unit.toLowerCase()}`]);
  const known = new Set(spans(pool).map(([, k]) => k));
  for (const [all, k] of spans(text)) { checked++; if (!known.has(k)) bad.add(all); }
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    // "I have no record of her working at Google" may repeat a name from the question.
    const denies = /\b(no|not|only|cannot|can't|don't|doesn't|isn't|hasn't|unable)\b/i.test(sentence.replace(/’/g, "'"));
    for (const w of words(sentence)) {
      if (!/\p{Lu}/u.test(w)) continue;
      const k = norm(w); if (PLAIN.has(k) || PLAIN.has(w.toLowerCase())) continue;
      checked++;
      if (!have.has(k) && !(denies && asked.has(k))) bad.add(w);
    }
  }
  return { ok: bad.size === 0, checked, unsupported: [...bad] };
}
