// The word-for-word checker on the home page: a claim is kept only if all of it
// appears, in order, in the source. Pure and DOM-free, so the build and the tests use it too.
export const MIN_WORDS = 3;
const norm = (w) => w.toLowerCase().replace(/[’‘]/g, "'").replace(/^[^\p{L}\p{N}#]+|[^\p{L}\p{N}%]+$/gu, "");
export const tokens = (text) => String(text).split(/\s+/).filter((w) => norm(w));

// Returns the longest run of words the claim shares with the source, and the verdict.
export function check(claim, source) {
  const c = tokens(claim), s = tokens(source), cn = c.map(norm), sn = s.map(norm);
  let len = 0, from = 0, at = 0;
  for (let i = 0; i < cn.length; i++) for (let j = 0; j < sn.length; j++) {
    let k = 0;
    while (i + k < cn.length && j + k < sn.length && cn[i + k] === sn[j + k]) k++;
    if (k > len) { len = k; from = i; at = j; }
  }
  // Also accept words that line up with the source around that run, so a single changed
  // number is the only word struck out.
  const words = c.map((w, i) => ({ w, ok: len > 0 && cn[i] === sn[at + i - from] }));
  const missing = words.filter((x) => !x.ok && !sn.includes(norm(x.w))).map((x) => x.w.replace(/[.,;:!?]+$/, ""));
  const verdict = c.length < MIN_WORDS ? "short" : len === c.length ? "kept" : "dropped";
  // Source positions to highlight: those the accepted words line up with.
  const hits = verdict === "short" ? [] : words.flatMap((x, i) => (x.ok ? [at + i - from] : []));
  return { verdict, words, missing, hits };
}

export function explain({ verdict, missing }) {
  if (verdict === "short") return `Write at least ${MIN_WORDS} words to check.`;
  if (verdict === "kept") return "Every word is in the source, in that order.";
  if (!missing.length) return "Those words are in the source, but not in that order.";
  const m = missing.slice(0, 3).map((w) => `“${w}”`);
  return `${m.length > 1 ? m.slice(0, -1).join(", ") + " and " + m.at(-1) : m[0]} ${m.length > 1 ? "aren't" : "isn't"} in the source.`;
}
