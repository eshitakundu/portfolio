# eshita.dev

Source for my portfolio at **[eshita.dev](https://eshita.dev)**: projects, open source, experience and a printable résumé.

## How it's built

A dependency-free static site: hand-written HTML, CSS and vanilla JavaScript, no framework. One Cloudflare Pages Function powers the optional "Ask my AI agent" panel.

| Path | What it does |
|---|---|
| `index.html` | Portfolio page. Hand-written, except the blocks between `<!-- name:start -->` and `<!-- name:end -->`, which the build fills in |
| `resume.html` + `css/resume.css` + `js/resume.js` | Web résumé with a print stylesheet |
| `resume/Eshita_Kundu_Resume.tex` | Source of the one-page PDF. Run `pdflatex` on it and copy the result to `assets/` |
| `404.html` | Not-found page |
| `js/data.js` | Single source of truth for projects, open source and experience |
| `js/render.js` | Turns `data.js` into HTML at build time. Not sent to visitors |
| `js/main.js` | Browser behaviour: gameplay clip, agent panel |
| `css/base.css` | Palette and type shared by every page, in light and dark |
| `css/home.css` | Home-page layout, including the blue lines that join a detail to its note |
| `lib/ground.js` | Checks every name and number in the agent's answer against its tool results |
| `functions/api/ask.js` | The agent: Workers AI (NVIDIA NIM as fallback) with four read-only tools over the site's own data, rate limited |
| `scripts/build.mjs` | Pre-renders the home page, writes `lib/kb.js`, then copies the site into `dist/` |
| `scripts/kb.mjs` | Builds the agent's knowledge (`lib/kb.js`) from `data.js` |
| `scripts/github.mjs` | Refreshes the GitHub numbers |
| `test/` | Tests for the eight-case results, the token drawing, the lines, the agent's grounding and fixed answers, facts shared with the résumé, and broken links |
| `assets/fonts/` | Kreon and Alegreya Sans (SIL Open Font License), self-hosted |
| `_headers` | Cache and security headers for Cloudflare Pages |

All content is in the HTML, so the page reads completely without JavaScript. The blue lines are CSS borders on boxes that touch both the detail and its note, or are placed as percentages of the picture they point into, so they need no script and stay attached at any width.

## The agent

The section only appears when `/api/ask` answers its health check, so the page is complete without it. To turn it on, add a **Workers AI** binding named `AI` to the Pages project (optional fallback: an `NIM_API_KEY` secret). The agent can only answer from `lib/kb.js` and shows each tool call it makes. An answer containing a name or number its tools didn't return gets one correction, then is replaced by the site's own data. The check covers names and numbers, not whether a sentence is a fair summary. Add `?agent=mock` to the URL to try the panel locally with canned answers.

## Develop and deploy

```bash
node --test                   # tests
node scripts/build.mjs        # pre-render, rebuild the agent's knowledge and dist/
npx serve dist                # preview locally
```

Pushing to `main` deploys to Cloudflare Pages.

To add a project, edit `js/data.js` and run the build. The home page's lists, token figures and eight test cases are in the `HOME` object at the end of the file; the paragraphs are in `index.html`. Items marked `onPage` have their own section, so they stay out of the lists.
