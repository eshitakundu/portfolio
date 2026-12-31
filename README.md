# eshita.dev

Source for my portfolio at **[eshita.dev](https://eshita.dev)**: projects, open source, experience and a printable résumé.

## How it's built

A dependency-free static site: hand-written HTML, CSS and vanilla JavaScript, no framework. One Cloudflare Pages Function powers the optional "Ask my AI agent" panel.

| Path | What it does |
|---|---|
| `index.html` | Home page and every project's page. The build fills in the blocks between `<!-- name:start -->` and `<!-- name:end -->` |
| `resume.html` + `css/resume.css` + `js/resume.js` | Web résumé with a print stylesheet |
| `resume/Eshita_Kundu_Resume.tex` | Source of the one-page PDF. Run `pdflatex` on it and copy the result to `assets/` |
| `404.html` | Not-found page |
| `js/data.js` | Single source of truth for projects, open source and experience |
| `js/render.js` | Turns `data.js` into HTML at build time. Not sent to visitors |
| `js/main.js` | Opens and closes the projects, plays the clips, runs the agent panel |
| `js/stage.js` | The spiral of curved screens that fly into the project cards as you scroll, on a plain 2D canvas |
| `js/try.js` | The things to try inside three of the projects |
| `css/base.css` | Palette and type for the résumé and the 404 page, in light and dark |
| `css/home.css` | Everything on the home page |
| `lib/ground.js` | Checks every name and number in the agent's answer against its tool results |
| `functions/api/ask.js` | The agent: Workers AI (NVIDIA NIM as fallback) with four read-only tools over the site's own data, rate limited |
| `scripts/build.mjs` | Pre-renders the home page, writes `lib/kb.js`, then copies the site into `dist/` |
| `scripts/kb.mjs` | Builds the agent's knowledge (`lib/kb.js`) from `data.js` |
| `scripts/github.mjs` | Refreshes the GitHub numbers |
| `test/` | Tests that every project is complete in the HTML, that the numbers keep their limits, the agent's grounding and fixed answers, facts shared with the résumé, and broken links |
| `assets/fonts/` | Host Grotesk (SIL Open Font License), self-hosted |
| `assets/media/` | One clip per project, 16:10 and silent, a half-size copy (`-s`) for the home page, and its first frame as the picture shown before it plays |
| `_headers` | Cache and security headers for Cloudflare Pages |

All content is in the HTML, so the page reads completely without JavaScript. The spiral needs no graphics chip: on a slow machine it draws a little less detail. As you scroll, its screens become the project cards below, and with reduced motion nothing turns or plays by itself.

## The agent

The button only appears when `/api/ask` answers its health check, so the page is complete without it. To turn it on, add a **Workers AI** binding named `AI` to the Pages project (optional fallback: an `NIM_API_KEY` secret). The agent can only answer from `lib/kb.js` and shows each tool call it makes. An answer containing a name or number its tools didn't return gets one correction, then is replaced by the site's own data. The check covers names and numbers, not whether a sentence is a fair summary.

## Develop and deploy

```bash
node --test                   # tests
node scripts/build.mjs        # pre-render, rebuild the agent's knowledge and dist/
npx serve dist                # preview locally
```

Pushing to `main` deploys to Cloudflare Pages.

To add a project, add it to `PROJECTS` in `js/data.js`, put its clip and first frame in `assets/media/`, and run the build. The room draws at most eight sheets.
