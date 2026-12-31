// ============================================================
// All site content lives here. Edit this file, then run the build.
//
// `draft: true` on any item means it will NOT render on the live site.
// it's queued for a real one-liner from Esh. Never flip draft to false
// with invented content; only when a real description is supplied.
// ============================================================

const BIO = {
  name: "Eshita Kundu",
  tagline: "Computer Science graduate (8.80 CGPA). I build LLM agents where code, not the model, makes the final call. Open to full-time AI engineering roles.",
  whisper: "she/her | Kolkata | open to full-time roles",
  photoSrc: "assets/img/avatar-photo.webp",
  body: `
    <p>I built and deployed <strong>ARIS</strong>, a tool that scores whether a software dependency is safe to adopt. It runs on a self-hosted fork of Heym.</p>
    <p>Most of my time goes into the unglamorous parts: getting scoring logic to give the same answer twice, keeping agent workflows from silently breaking, and building dashboards that hold up once people start clicking around in them.</p>
    <p>I won <strong>2nd Prize</strong> at the BRICS-FS-36 international final in China, hosted by WorldSkills Russia and partner organizations.</p>
  `
};

// ---- TERMINAL HERO -------------------------------------------------------
// Fake terminal session, typed out and looped in the desktop hero.
// `cmd: true` lines get the "C:\Users\eshita>" prompt prefix; others are
// treated as command output.
const TERMINAL_LINES = [
  { cmd: true, text: "whoami" },
  { text: "eshita kundu - agentic ai engineer, cs graduate" },
  { cmd: true, text: "cat status.txt" },
  { text: "2 agents live, 10+ merged OSS PRs, open to full-time roles" },
  { cmd: true, text: "cat awards.txt" },
  { text: "2nd place, BRICS-FS-36 international final (data analysis & viz, china)" },
  { cmd: true, text: "ls skills/" },
  { text: "python  fastapi  llm-agents  mcp  evals  postgres  docker" },
  { cmd: true, text: "ps --running" },
  { text: "TraceIntel.exe      RUNNING" },
  { text: "DevPulse.exe        RUNNING" },
  { text: "ARIS.exe            OFFLINE, saved reports" },
  { text: "job-search.exe      RUNNING" },
  { cmd: true, text: "contact --email" },
  { text: "eshita.kundu.2026@gmail.com" },
];

const CONTACT = {
  twitter: "https://x.com/EshitaKunn",
  email: "eshita.kundu.2026@gmail.com",
  linkedin: "https://linkedin.com/in/eshitakundu",
  github: "https://github.com/eshitakundu"
};

// ---- PROJECTS AND HOME PAGE TEXT --------------------------------------------
// The home page, each project's page and the Ask agent all read this.
// Every number was checked against its public repo or result file, December 2026.
// Each project needs assets/media/<id>.mp4 and <id>.webp (its first frame), 16:10.
// `status` is only for the agent; `alt` describes the footage.
const PROJECTS = [
  {
    id: "errand",
    color: "#ff4a36",
    proof: "In my tests, Claude paid a false bank account in 3 of 3 runs without Errand, and 0 of 3 with it.",
    alt: "Errand’s hound, then its demo: an agent pays a stranger’s account, and with Errand on, the payment is stopped",
    status: "Live: anyone can try the demo now.",
    name: "Errand",
    line: "Stops hidden instructions from taking over an AI agent.",
    lead: "An AI agent reads emails, files and web pages, and any of them can hide orders for it. Errand checks each action against what the user asked for, just before it runs.",
    stack: "JavaScript, Node.js, MCP, Claude Code hooks",
    facts: [
      ["Tests on a real agent", "I gave Claude Code an invoice with a false bank account in it. Without Errand, it paid that account in 3 of 3 runs. With Errand, in 0 of 3. A false email address went the same way: 3 of 3 without, 0 of 5 with. These are small tests on pretend tools, and a script typed the user’s answers."],
      ["How it decides", "Errand writes down what you asked for before the agent reads anything. Fixed rules then check each action against that. When Errand sits in front of a payment tool and the account number comes from a file, you have to type the one from your own records first. In front of Gmail it also shows you every email before it goes, by default."],
      ["What it costs", "It also blocks some honest work. Of 124 everyday office requests, 70 went through at the first try. After fixes 92 do, and another 17 become a question. On AgentDojo, a public benchmark, 32 of 60 jobs that needed an action finished, after I had tuned it on them. A simple list of allowed tools finished 41, but let far more attacks run: 68 of 850, against 5 at most."],
      ["What still gets through", "50 known attacks still work, and the project lists each one. Nobody outside the project has reviewed it yet."],
      ["Using it", "One command adds it to Claude Code. It can also sit in front of other tool servers, or go into your own agent as a library."]
    ],
    links: [
      ["Try the demo", "https://errand.eshita.dev/demo"],
      ["See the site", "https://errand.eshita.dev"],
      ["All the results", "https://github.com/eshitakundu/drawer/blob/main/docs/EVIDENCE.md"],
      ["Code", "https://github.com/eshitakundu/drawer"]
    ]
  },
  {
    id: "gaia",
    color: "#ffa63d",
    proof: "My biggest change cut one setup’s first prompt from 1,681 tokens of tool text to 229.",
    alt: "Animation: fifteen tool descriptions, 1,681 tokens, shrink to a short menu of names, 229 tokens",
    status: "Merged pull requests in AMD's open-source agent framework.",
    name: "AMD GAIA",
    line: "More than ten changes merged into AMD’s open-source agent framework.",
    lead: "GAIA is AMD’s open-source framework for running AI agents on your own computer. More than ten of my changes are part of it. The biggest one stops an agent reading about every connected tool before it knows which ones it needs.",
    stack: "Python, C++, MCP",
    facts: [
      ["Less to read before the first reply", "I started with a test that counts how much text connected tools add to an agent’s prompt. On one setup, 15 tools added 1,681 tokens. My next change sends a short menu of their names instead, which is 229. The clip above is an animation I made from the real tool text."],
      ["Letting the model know what it has", "GAIA’s main agent already held connected tools back to save space, but nothing told the model they existed. It now gets the same menu, which costs about 110 tokens."],
      ["When the saving applies", "The 229 figure is for a setup GAIA doesn’t switch on by default. I counted it with a script and no live model. Once a request needs one of the tools, all 15 load and the total is 1,800."],
      ["Password fix", "In GAIA’s C++ version, a bad settings file could hand another app’s saved password to a tool server. GAIA now refuses. AMD released the fix in v0.28.1."],
      ["Scheduled tasks", "GAIA can run reminders and daily summaries on a schedule. One mistyped setting used to stop all of them without a word. Now only the broken one pauses, and GAIA says what to fix. AMD released this in v0.28.2."],
      ["Smaller changes", "One lets a tool pass a large result straight to another. Others fix cancelled calls, web connections that didn’t follow the MCP standard, saved connectors that went out of date, and mistakes in the documentation."]
    ],
    links: [
      ["The tool-loading change", "https://github.com/amd/gaia/pull/8535"],
      ["The password fix", "https://github.com/amd/gaia/pull/10862"],
      ["The scheduled-task fix", "https://github.com/amd/gaia/pull/11561"],
      ["All my changes", "https://github.com/amd/gaia/pulls?q=is%3Apr+author%3Aeshitakundu+is%3Amerged"]
    ]
  },
  {
    id: "traceintel",
    color: "#5b74ff",
    proof: "It signed or refused all 16 of my test requests correctly, and 473 automated tests run on every change.",
    alt: "A cheque made out to the wrong address gets a red BLOCK stamp, then the live check gives the same verdict",
    status: "Live: anyone can try it now.",
    name: "TraceIntel",
    line: "Checks a crypto payment before an AI agent signs it.",
    lead: "Some AI agents can spend their owner’s cryptocurrency. Before one signs a payment, TraceIntel works out what the payment would do and answers allow, warn or block.",
    stack: "Python, FastAPI, MCP, PostgreSQL, React",
    facts: [
      ["A swap it blocked", "In one recorded test, a script asked it to sign a swap that gave away about $1,517 of crypto for about $44. TraceIntel ran the swap as a simulation first, then refused."],
      ["Why rules give the verdict", "A language model can be argued with, and it can answer differently the next time. So fixed rules make the decision, and a model only helps read what the user asked for."],
      ["How I tested it", "I put it in front of a test wallet on a copy of Ethereum and sent 16 requests, some safe and some harmful. It signed or refused all 16 correctly. I wrote those cases myself, so they aren’t an independent test. Another 473 automated tests run on every change."],
      ["Known gaps", "The price check needs a known price for both coins, and a dishonest contract can behave well in a simulation."]
    ],
    links: [
      ["Try the check", "https://traceintel.eshita.dev/check"],
      ["Watch the demo", "https://drive.google.com/file/d/1-5eEX6gudDaP5FLFxx9WotcHQ9CJlThD/view"],
      ["The 16 results", "https://github.com/eshitakundu/TraceIntel/blob/main/evals/results/guard-anvil.json"],
      ["Code", "https://github.com/eshitakundu/TraceIntel"]
    ]
  },
  {
    id: "devpulse",
    color: "#ff7a2b",
    proof: "In a run on 20 tools, all 149 points it made quoted a real comment, word for word.",
    alt: "A DevPulse report with quoted pros and cons",
    status: "Live: anyone can try it now.",
    name: "DevPulse",
    line: "Sums up what Hacker News thinks of a developer tool, with quotes.",
    lead: "Type in a developer tool and DevPulse reads the Hacker News threads about it, then lists what people like and dislike. Each point quotes a comment and links to it.",
    stack: "Python, FastAPI, Pydantic, Cloudflare Workers",
    facts: [
      ["Checking every quote", "A model suggests each point and the quote behind it. My code then looks for that quote, word for word, in the comment it cites. If it isn’t there, the model gets one more try before the point is dropped."],
      ["Results on 20 tools", "I ran it on 20 tools in November. One request failed. The other 19 reports made 149 points, and every quote matched its comment."],
      ["The Go problem", "Four points in the report on the language Go quoted people who were just using the word “go”. DevPulse now checks what a thread is about first."],
      ["Next", "I haven’t measured whether the summaries are good. The next test compares them with threads that have been labelled."]
    ],
    links: [
      ["See the report on Bun", "https://devpulse.eshita.dev/?tool=Bun"],
      ["Results for all 20 tools", "https://github.com/eshitakundu/DevPulse/blob/main/evals/results/live-2026-11-17.json"],
      ["Code", "https://github.com/eshitakundu/DevPulse"]
    ]
  },
  {
    id: "blowup",
    color: "#35c8ff",
    proof: "With my rule changes, one unfair loss rate fell from 72% to 45% in 300 simulated matches.",
    alt: "BLOWUP’s title screen, then a match where players throw a lit bomb",
    status: "Playable online. Team project.",
    name: "BLOWUP",
    line: "A 3D party game my team built. 2nd of 102 in a hackathon.",
    lead: "One player is holding a bomb and has to pass it on before it goes off. I rebuilt the 3D side of the game, and used simulated matches to find the rules that weren’t fair.",
    stack: "TypeScript, React Three Fiber, Rust, Solana",
    facts: [
      ["My part", "I rebuilt the harbour, animated characters, weather, menus and tutorial. I also proposed the rule changes, and a teammate added them to the online game."],
      ["What was unfair", "I studied about 9,000 matches between bots. With two players left, whoever started with the bomb lost at least 72% of the time. The fuse left time for about one throw."],
      ["After the new rules", "I proposed nine changes and all nine went into the game. In 300 simulated matches with eight of them in place, that 72% fell to 45%. The bots can’t tell me whether people enjoy it more."]
    ],
    links: [
      ["Play it on a computer", "https://blowup-magicblock.onrender.com"],
      ["The nine rule changes", "https://github.com/luxw-tf/BlowUp-MagicBlock/blob/main/docs/onchain-tuning.md"],
      ["Code", "https://github.com/luxw-tf/BlowUp-MagicBlock"],
      ["Award announcement", "https://x.com/magicblock/status/2128127152495460604"]
    ]
  },
  {
    id: "agon",
    color: "#35e39a",
    proof: "A team project. I built the landing site, with its 3D intro and demo clips.",
    alt: "Agon’s trading screen beside an AI assistant",
    status: "Team hackathon project. It uses pretend money only.",
    name: "Agon",
    line: "Lets an AI assistant practise crypto trading within fixed limits.",
    lead: "My team built Agon for the Colosseum hackathon. An assistant such as Claude Code can look up Solana tokens and trade them with pretend money, and every trade has to pass a check first.",
    stack: "TypeScript, MCP, Solana, Jupiter API",
    facts: [
      ["My part", "I built the landing site, with its 3D intro, demo clips and install steps, and wrote task notes on trade safety. My teammates built the trading server and the check on each trade."],
      ["How the check works", "It’s ordinary code outside the model, so the model can’t talk its way past it. It limits how much a trade can spend and how far the price can slip. If a result is unclear, Agon treats the trade as failed and doesn’t retry, since a second try could buy twice."],
      ["Where it stands", "It uses pretend money only, so the limits haven’t been tested with real funds."]
    ],
    links: [
      ["Visit Agon", "https://agon-landing-mu.vercel.app"],
      ["Watch the demo", "https://youtu.be/2ded1QWIE_g"]
    ]
  },
  {
    id: "aris",
    color: "#c8f73a",
    proof: "Code does the scoring, not the model, so the same evidence always gets the same verdict.",
    alt: "ARIS researching a library and giving a verdict",
    status: "The research server is offline, so the site shows saved reports and a demo video.",
    name: "ARIS",
    line: "Scores whether your team should use a software library.",
    lead: "Give ARIS the name of a library and a link to your code. It researches eight sources, scores the library out of 100 and emails you a recommendation, from adopt to avoid.",
    stack: "Python, Heym, NVIDIA NIM, Docker",
    facts: [
      ["How it scores", "Models read the sources and write the report. Python works out the six scores and the total, so the same evidence always gets the same verdict. 38 tests cover that code."],
      ["The Python step I added", "ARIS runs on my copy of Heym, an open-source workflow tool that had no separate step for running Python. I built one and suggested it to Heym, whose team later released their own."],
      ["A report to read", "I asked it about Django REST framework for Wagtail, which already uses it. ARIS said keep it: 72.6 out of 100, with maintenance lowest at 48."],
      ["Status", "The research server is offline, so you can’t run a new report. Of the five on the site, one is from a real run and four are samples."]
    ],
    links: [
      ["Read the reports", "https://aris.eshita.dev"],
      ["Watch the demo", "https://drive.google.com/file/d/1jML5SADdQUz9jS4FM7lG59d3zc-DFHqd/view"],
      ["Heym’s reply", "https://github.com/heymrun/heym/discussions/136"],
      ["Code", "https://github.com/eshitakundu/ARIS"]
    ]
  }
];

const SITE = {
  intro: "I’m an AI engineer in Kolkata and a 2026 graduate. I build AI agents and the tools and tests around them. AMD has merged more than ten of my changes into its agent framework. I’m looking for a full-time job, remote or relocating.",
  more: [
    ["Bug-fixing agent for Kaggle", "Repairs Python bugs offline. 971st of 7,139 entries in the Gemma 4 Developer Agent contest. I started from a public setup and added steps to reproduce each bug and check the fix.", ""],
    ["Jev Flow", "Sorts customer support messages and passes the unclear ones to a person.", "https://jevflow.eshita.dev"],
    ["Study Buddy", "Lets Claude search your notes and past exam papers, quiz you, and track what you’ve learned.", "https://github.com/eshitakundu/study-buddy"],
    ["GitHub Ranker", "Scores GitHub profiles against the skills a job needs.", "https://github.com/eshitakundu/github-ranker-remote-mcp-server"],
    ["Readmit", "Shows why an Ethereum test transaction failed and how to fix it. Team project: I built most of the web app.", "https://readmit-kohl.vercel.app"],
    ["Constellation", "Turns any name into a constellation made of real stars.", "https://constellation.eshita.dev"]
  ],
  background: [
    ["Languages and tools", "Python, TypeScript, JavaScript, FastAPI, MCP, React, PostgreSQL, Docker and Cloudflare Workers, all used in the projects above."],
    ["B.Tech, Computer Science and Engineering", "Sister Nivedita University, Kolkata, 2022 to 2026. CGPA 8.80 out of 10."],
    ["Automation developer and business analyst", "Employability.life, in a programme with Federation University Australia, September to November 2024. I built a bot that turns vendor receipts into Excel reports. In the programme’s simulated task it beat the benchmark, saving more than 10 hours a week."],
    ["Second prize, BRICS data analysis and visualization contest", "International final in China, 2024. I competed remotely."],
    ["Merged fixes in two other open-source projects", "Two in CrossGL, which translates graphics code between languages, and two in the course AI Engineering from Scratch."]
  ]
};

// ---- SOURCES -------------------------------------------------------------
// Where each claim can be checked.
const SOURCES = [
  { n: 1, type: "Live", title: "TraceIntel, running", href: "https://traceintel.eshita.dev" },
  { n: 2, type: "Site", title: "ARIS, saved reports (research server offline)", href: "https://aris.eshita.dev" },
  { n: 3, type: "Live", title: "DevPulse, running", href: "https://devpulse.eshita.dev/?tool=Bun" },
  { n: 4, type: "PRs", title: "My merged pull requests in amd/gaia", href: "https://github.com/amd/gaia/pulls?q=is%3Apr+author%3Aeshitakundu+is%3Amerged" },
  { n: 5, type: "Credential", title: "BRICS-FS-36 second prize certificate", href: "https://drive.google.com/file/d/1eUbbKUpUdZsSF0-W7ApcbcmyK6M2rRP9/view?usp=drive_link" },
  { n: 6, type: "Credential", title: "EL Excellence Award, Top 50 Learner", href: "https://drive.google.com/file/d/1GGTMfMh05PWTjIRcA4W3HnQFWSENJk-e/view" },
  { n: 7, type: "Code", title: "TraceIntel offline evals and live-run results", href: "https://github.com/eshitakundu/TraceIntel/tree/main/evals" },
  { n: 8, type: "CI", title: "TraceIntel CI: tests and evals on every push", href: "https://github.com/eshitakundu/TraceIntel/actions/workflows/ci.yml" },
  { n: 9, type: "Code", title: "ARIS workflow graph and scoring nodes", href: "https://github.com/eshitakundu/ARIS/tree/main/workflows" },
  { n: 10, type: "CI", title: "ARIS scoring tests", href: "https://github.com/eshitakundu/ARIS/actions/workflows/tests.yml" },
  { n: 11, type: "Docs", title: "ARIS README: architecture and the Heym Code node", href: "https://github.com/eshitakundu/ARIS#readme" },
  { n: 12, type: "Data", title: "DevPulse live benchmark over 20 tools, 17 Nov 2026", href: "https://github.com/eshitakundu/DevPulse/blob/main/evals/results/live-2026-11-17.json" },
  { n: 13, type: "CI", title: "DevPulse CI: guardrail eval and tests", href: "https://github.com/eshitakundu/DevPulse/actions/workflows/ci.yml" },
  { n: 14, type: "PRs", title: "My merged pull requests in CrossGL/crosstl", href: "https://github.com/CrossGL/crosstl/pulls?q=is%3Apr+author%3Aeshitakundu+is%3Amerged" },
  { n: 15, type: "PR", title: "ai-engineering-from-scratch #720", href: "https://github.com/rohitg00/ai-engineering-from-scratch/pull/720" },
  { n: 16, type: "Credential", title: "XPMC automation work, Federation University Australia", href: "https://drive.google.com/file/d/1UYP0-IhTqH1KCa6GsnZkKMWBa8agiodJ/view?usp=sharing" },
  { n: 17, type: "Code", title: "Study Buddy MCP server", href: "https://github.com/eshitakundu/study-buddy" },
  { n: 18, type: "Video", title: "Agon hackathon demo", href: "https://youtu.be/2ded1QWIE_g" },
  { n: 19, type: "Discussion", title: "Heym maintainers ship the proposed Python node (#136)", href: "https://github.com/heymrun/heym/discussions/136" },
  { n: 20, type: "Live", title: "Agon landing page", href: "https://agon-landing-mu.vercel.app" },
  { n: 22, type: "Docs", title: "TraceIntel pre-sign check, before and after", href: "https://github.com/eshitakundu/TraceIntel/blob/main/docs/presign.md" },
  { n: 23, type: "Docs", title: "TraceIntel model versus rule-based baseline", href: "https://github.com/eshitakundu/TraceIntel/blob/main/docs/model-vs-baseline.md" },
  { n: 21, type: "Recommendation", title: "LinkedIn recommendation, XPMC program", href: "https://www.linkedin.com/in/eshitakundu/details/recommendations/" }
];

// Smaller builds, listed compactly under the case files (ids from the lists below).
const BUILD_ORDER = ["jev-flow", "study-buddy-mcp", "github-ranker-mcp", "deep-research-agent", "nooa-mini-lab", "mcp-devops-hub", "lost-media-detective", "mcp-api-key-server", "hn-mcp", "flowchart-mcp", "demo-mcp-server", "daily-tech-digest-live", "repobrief", "reply-radar", "moodify", "netflix-elt-dbt-live"];
const EARLIER_ORDER = ["elearning-analytics-dbt", "disease-outbreak-predictor", "ecommerce-spending", "espresso-yourself", "vbs-calculator"];

// ---- RESUME SECTIONS (mirrors jake.tex exactly; do not add unproven claims) --

const EDUCATION = [
  {
    school: "Sister Nivedita University",
    dates: "Jun 2022 - Jun 2026",
    degree: "B.Tech in Computer Science and Engineering",
    meta: "CGPA: 8.80 / 10"
  }
];

const EXPERIENCE = [
  {
    org: "Employability.life (XPMC Program), Federation University Australia",
    cert: "https://drive.google.com/file/d/1UYP0-IhTqH1KCa6GsnZkKMWBa8agiodJ/view?usp=sharing",
    dates: "Sep 2024 - Nov 2024",
    role: "Automation Developer & Business Analyst (Top 50 Learner award)",
    location: "Kolkata, India",
    bullets: [
      "Gathered requirements from client documents and authored Process Design Documents (PDDs) across Agile sprints, owning testing and stakeholder sign-off.",
      "Built a UiPath web-automation bot that turns PDF data into submitted online forms.",
      "Automated vendor receipt processing with OCR and intelligent document processing (UiPath Document Understanding) into Excel reports. In the programme's simulated business problem it beat the set benchmark, saving 10+ hours a week with 70% fewer errors."
    ]
  }
];

const ACHIEVEMENTS = [
  {
    title: "Second prize, BRICS-FS-36 Data Analysis & Visualization",
    cert: "https://drive.google.com/file/d/1eUbbKUpUdZsSF0-W7ApcbcmyK6M2rRP9/view?usp=drive_link",
    org: "International final, China, 2024, competed remotely",
    desc: "Won second prize in the international final held in China and hosted by WorldSkills Russia and partner organizations."
  },
  {
    title: "EL Excellence Award - Top 50 Learner",
    cert: "https://drive.google.com/file/d/1GGTMfMh05PWTjIRcA4W3HnQFWSENJk-e/view",
    citation: "https://drive.google.com/file/d/1YVZL-pyKFrt_LN6Briw1cF5UIUr_n_7M/view",
    org: "Federation University Australia, Feb 2026",
    desc: "Selected among the program’s Top 50 Learners; citation co-signed by both organizations' COO and CEO."
  }
];

const CERTIFICATIONS = [
  { name: "Applied ML in Python", cert: "https://drive.google.com/file/d/1VJWcxqMfhzTZrcLeHnlotZAyNLGY2VhV/view?usp=sharing", org: "University of Michigan", date: "Apr 2025" },
  { name: "OCI AI Foundations", cert: "https://drive.google.com/file/d/11d-zq13ilOsTe8kAMNJ35lhlTo-YA5TA/view?usp=sharing", org: "Oracle", date: "Jul 2025" },
  { name: "MCP Mastery", cert: "https://drive.google.com/file/d/18AgmTAJGU2zwegKp96C6OH06Ux1U24bx/view?usp=sharing", org: "Coursera", date: "2026" },
  { name: "SQL", cert: "https://drive.google.com/file/d/10pEUAIvh9mh0-mswEgHcz70reCDYTkTn/view?usp=sharing", org: "University of Colorado Boulder", date: "Apr 2025" }
];

// Matched directly to the Drive links Esh sent (filenames confirmed by
// fetching each link's title). Linked straight to Drive like the rest of
// CERTIFICATIONS, no local file copy needed.
const CERTIFICATIONS_MORE = [
  { name: "Google Business Intelligence", org: "Google", cert: "https://drive.google.com/file/d/1mNmnKZC7PrGra5U6kKfpYND2YIV0zMtv/view?usp=drive_link" },
  { name: "Oracle Visual Builder (VBCS)", org: "Oracle", cert: "https://drive.google.com/file/d/1I2WwVDHPvaEbkhyw4hm6XGJAKKqC1EIj/view" },
  { name: "Network Security Management", org: "Chongqing Polytechnic", cert: "https://drive.google.com/file/d/1Oh54b18EynwooDJe9FAzwpiEAIBo9eVz/view?usp=sharing" },
  { name: "Job Simulation", org: "Forage", cert: "https://drive.google.com/file/d/14myZWQII6nwkJpEKSx2b0hLYF-oateOz/view?usp=sharing" },
  { name: "XPMC Work Readiness Program Report", org: "Federation University Australia", cert: "https://drive.google.com/file/d/12Rs7PjVmIKwllaCDCizftFmEKKvSpB_O/view?usp=sharing" },
  { name: "Data Science", org: "Internshala", cert: "https://drive.google.com/file/d/1JWIchjJfJ6HGZRRpu7cLJ8Db23VIaZYa/view?usp=sharing" },
  { name: "NSDC", org: "Internshala", cert: "https://drive.google.com/file/d/1bIvUX8Vp0f8O-hgUYQBwuOYPZcn_GaZU/view?usp=sharing" },
  { name: "AICTE Internship", org: "AICTE", cert: "https://drive.google.com/file/d/1VxtdG1Asu9mI2xC9VTSupmY1NGKet3xi/view?usp=sharing" },
  { name: "Data Analytics Essentials", org: "CISCO", cert: "https://drive.google.com/file/d/1qbez9dkHCUw4WrLxaGpaUD01ZZVORYRO/view?usp=sharing" },
  { name: "PRAYAS 2024", org: "", cert: "https://drive.google.com/file/d/1Zq0Yrm_673zGfjQP2Fzi01vTTBW6cq4W/view?usp=sharing" }
];

// Same groups and wording as the résumé.
const SKILLS = {
  "AI and agents": ["MCP (Python SDK, FastMCP)", "tool calling", "RAG", "prompt engineering", "LLM evals", "guardrails", "LangGraph"],
  "LLMs and retrieval": ["Claude", "OpenRouter", "NVIDIA NIM", "embeddings", "FAISS"],
  "Engineering": ["Python", "TypeScript", "JavaScript", "SQL", "FastAPI", "Pydantic", "React", "PostgreSQL", "GitHub Actions"],
  "Cloud and testing": ["Docker", "Cloudflare Workers", "pytest", "Playwright", "Claude Code"]
};

// ---- PROJECTS -----------------------------------------------------------

// Flagship / detailed projects get the full annotated-diagram treatment.
// Current deployed work leads; keep descriptions grounded in implementation.
const FLAGSHIP = [
  {
    id: "jev-flow",
    name: "Jev Flow | Support Triage with Human Review",
    hex: ["#8FC97A", "#000000"],
    caption: "the model answers typed questions; a tested policy routes",
    desc: "Support-triage inbox where an LLM answers typed questions and a deterministic, tested policy routes each message, with human review below a confidence threshold. Changing the threshold reroutes instantly without a new model call.",
    tags: ["TypeScript", "Next.js", "Zod", "React Flow", "Human-in-the-loop"],
    links: [
      { label: "Live", href: "https://jevflow.eshita.dev" },
      { label: "GitHub", href: "https://github.com/eshitakundu/jev-flow" }
    ]
  },
  {
    id: "deep-research-agent",
    name: "Deep Research Agent",
    hex: ["#99CCFF", "#8FC97A"],
    caption: "three agents, one research question, run in parallel",
    desc: "Multi-agent research orchestration on Heym. Three agents (web search, document analysis, trend analysis) run on the same question at once, then fold their findings into one brief.",
    tags: ["Python", "Multi-Agent", "LLM", "Tavily", "NVIDIA NIM", "Agentic AI"],
    links: [{ label: "GitHub", href: "https://github.com/eshitakundu/deep-research-agent" }]
  },
  {
    id: "mcp-devops-hub",
    name: "MCP Driven DevOps Orchestration Hub",
    hex: ["#000000", "#FFD84D", "#F5A3C7"],
    caption: "chat-driven DevOps jobs through fixed agent skills",
    desc: "Team-built DevOps job runner where I built the OpenClaw agent layer: a Telegram bot and 6 fixed, argument-free skills for network, system, and login checks, job-status reports, and failed-job log analysis.",
    tags: ["OpenClaw", "Telegram Bot", "Agent Skills", "Node.js", "REST APIs"],
    links: [
      { label: "GitHub", href: "https://github.com/Mouli51ch/Devops-Automation/tree/feature/openclaw-agent" },
      { label: "Demo", href: "https://drive.google.com/file/d/1hDGKNvoISSvxF2wnWiTTDwlYouhe_ICL/view?usp=sharing" }
    ]
  },
  {
    id: "study-buddy-mcp",
    kind: "mcp-server",
    name: "Study Buddy MCP | Personal Study System",
    hex: ["#F5A3C7", "#6699FF"],
    caption: "a personal MCP server for studying, doubling as a full protocol reference",
    desc: "Python MCP server exposing 13 tools, 3 resources, and 4 prompts across the full set of MCP primitives, giving Claude structured, path-traversal-safe access to personal study notes and past-year question papers, with PDF, DOCX, and image support. SQLite-backed mastery tracking with fuzzy topic matching prevents silent duplicate topics. Built for the Codédex Monthly Challenge, June 2026.",
    tags: ["Python", "MCP", "SQLite", "Pydantic", "uv"],
    links: [{ label: "GitHub", href: "https://github.com/eshitakundu/study-buddy" }]
  },
  {
    id: "github-ranker-mcp",
    kind: "mcp-server",
    name: "GitHub Ranker | Remote MCP Server",
    hex: ["#6699FF", "#000000"],
    caption: "ranks candidates against a job description, automatically",
    desc: "A remote MCP server that ranks GitHub candidates against job requirements using FastMCP + the GitHub API.",
    tags: ["Python", "GitHub API", "MCP", "FastMCP", "httpx", "Render"],
    links: [{ label: "GitHub", href: "https://github.com/eshitakundu/github-ranker-remote-mcp-server" }]
  },
  {
    id: "flowchart-mcp",
    kind: "mcp-server",
    name: "Flowchart MCP Server",
    hex: ["#8FC97A", "#000000"],
    caption: "describe a process in English, get a flowchart back",
    desc: "MCP server that lets Claude generate academic-quality flowcharts from natural language or code.",
    tags: ["Python", "SVG", "Graphviz", "MCP", "Automation"],
    links: [{ label: "GitHub", href: "https://github.com/eshitakundu/flowchart-mcp-server" }]
  },
  {
    id: "hn-mcp",
    kind: "mcp-server",
    name: "Hacker News MCP Server",
    hex: ["#FFD84D", "#000000"],
    caption: "Hacker News, exposed as MCP tools",
    desc: "MCP server that exposes Hacker News as tools, resources, and prompts, built on the official Python MCP SDK.",
    tags: ["Python", "Hacker News", "MCP", "Model Context Protocol"],
    links: [{ label: "GitHub", href: "https://github.com/eshitakundu/hn-mcp-server" }]
  }
];

// Data engineering & analytics projects.
const DATA_PROJECTS = [
  {
    id: "elearning-analytics-dbt",
    name: "E-learning Analytics (dbt + Snowflake)",
    desc: "End-to-end analytics engineering project. E-learning platform data modeled across staging, dimensions, facts, and a consolidated performance mart.",
    tags: ["SQL", "Snowflake", "dbt", "Analytics Engineering"],
    links: [{ label: "GitHub", href: "https://github.com/eshitakundu/elearning-analytics-dbt" }]
  },
  {
    id: "disease-outbreak-predictor",
    name: "Disease Outbreak Predictor",
    desc: "Streamlit web app predicting diabetes, heart disease, and Parkinson's disease risk using trained ML models.",
    tags: ["Python", "Streamlit", "Machine Learning"],
    links: [{ label: "GitHub", href: "https://github.com/eshitakundu/disease-outbreak-predictor" }]
  },
  {
    id: "ecommerce-spending",
    name: "E-Commerce Customer Spending Analysis",
    desc: "Analyzes customer behavior to help an e-commerce company decide whether to invest in their mobile app or website for revenue growth, using Linear Regression & Gradient Descent.",
    tags: ["Python", "Regression", "ML"],
    links: [{ label: "GitHub", href: "https://github.com/eshitakundu/E-Commerce-Customer-Spending-Analysis" }]
  },
  { id: "netflix-elt", name: "Netflix-style ELT (dbt + DuckDB)", draft: true, tags: ["dbt", "DuckDB", "ELT"], links: [{ label: "GitHub", href: "https://github.com/eshitakundu/netflix-elt-dbt" }] },
  { id: "csv-mysql-airflow", name: "CSV → MySQL Airflow Pipeline", draft: true, tags: ["Python", "Airflow", "MySQL"], links: [{ label: "GitHub", href: "https://github.com/eshitakundu/csv-mysql-airflow" }] },
  { id: "powerbi-hospitality", name: "Hospitality Revenue Insights (Power BI)", draft: true, tags: ["Power BI"], links: [{ label: "GitHub", href: "https://github.com/eshitakundu/PowerBI-Hospitality-Revenue-Insights" }] },
  { id: "coffee-sales-dashboard", name: "Coffee Sales Dashboard", draft: true, tags: ["Dashboard"], links: [{ label: "GitHub", href: "https://github.com/eshitakundu/Coffee-Sales-Dashboard" }] },
  { id: "ml-xgboost", name: "ML / XGBoost Experiments", draft: true, tags: ["Jupyter", "XGBoost"], links: [{ label: "GitHub", href: "https://github.com/eshitakundu/ML-XGBoost-Experiments" }] }
];

// Other / fun builds.
const MISC_PROJECTS = [
  {
    id: "espresso-yourself",
    name: "espresso-yourself",
    desc: "An AI-powered coffee shop where your rants meet comforting advice, awkward encouragement, or brutally honest roasts.",
    tags: ["Python", "Gemini API", "LangChain", "Streamlit"],
    links: [{ label: "GitHub", href: "https://github.com/eshitakundu/espresso-yourself" }]
  },
  {
    id: "vbs-calculator",
    name: "vbs-calculator",
    desc: "Calculator app built in Oracle Visual Builder (VBCS).",
    tags: ["HTML", "Oracle VBCS"],
    links: [{ label: "GitHub", href: "https://github.com/eshitakundu/vbs-calculator" }]
  },
  {
    id: "repobrief",
    name: "repobrief",
    desc: "Understand any GitHub repo in seconds: metadata, README and recent commits, summarised by a free OpenRouter model or as a facts-only brief. Clear errors, tests, CI.",
    tags: ["Python", "httpx", "GitHub API", "OpenRouter", "pytest"],
    links: [{ label: "GitHub", href: "https://github.com/eshitakundu/repobrief" }]
  },
  { id: "daily-tech-digest", name: "daily-tech-digest", draft: true, tags: ["Automation"], links: [{ label: "GitHub", href: "https://github.com/eshitakundu/daily-tech-digest" }] },
  { id: "pow-app", name: "pow-app", draft: true, tags: ["Python"], links: [{ label: "GitHub", href: "https://github.com/eshitakundu/pow-app" }] },
  { id: "neuraseek", name: "NeuraSeek", draft: true, tags: ["Python"], links: [{ label: "GitHub", href: "https://github.com/eshitakundu/NeuraSeek" }] },
  { id: "constellation-app", name: "constellation-app", draft: true, tags: ["JavaScript"], links: [{ label: "GitHub", href: "https://github.com/eshitakundu/constellation-app" }] },
  {
    id: "reply-radar",
    name: "Reply Radar",
    desc: "Local tool that finds X posts worth replying to and drafts replies in your voice with a free LLM. It cleans, scores and de-duplicates imported posts, falls back between free models when one is busy, and never posts for you: you review each draft and post it yourself.",
    tags: ["JavaScript", "Node.js", "OpenRouter", "Playwright"],
    links: [
      { label: "GitHub", href: "https://github.com/eshitakundu/reply-radar" }
    ]
  },
  {
    id: "moodify",
    name: "MoodIfy",
    desc: "Community music TV: tell it how you feel and get a song someone shared for that feeling. Free LLM mood reader with keyword fallback, TF-IDF retrieval and layered moderation.",
    tags: ["Python", "FastAPI", "OpenRouter", "Cloudflare Workers + D1"],
    links: [
      { label: "Live", href: "https://moodify.eshita.dev" },
      { label: "GitHub", href: "https://github.com/eshitakundu/MoodIfy" }
    ]
  },
  { id: "nooa-mini-lab", name: "nooa-mini-lab", desc: "Minimal NVIDIA NOOA experiment: an agent that inspects and modifies live Python state through object-oriented actions.", tags: ["Python", "NOOA", "Agents"], links: [{ label: "GitHub", href: "https://github.com/eshitakundu/nooa-mini-lab" }] },
  { id: "mcp-api-key-server", name: "mcp-api-key-server", kind: "mcp-server", desc: "Tiny MCP server that only answers requests carrying an API key, for checking what clients and tunnels really send.", tags: ["Python", "MCP", "Auth"], links: [{ label: "GitHub", href: "https://github.com/eshitakundu/mcp-api-key-server" }] },
  { id: "demo-mcp-server", name: "demo-mcp-server", desc: "Minimal FastMCP server with two typed tools; my template for larger MCP servers, with MCP Inspector and Claude Desktop setup.", tags: ["Python", "FastMCP"], links: [{ label: "GitHub", href: "https://github.com/eshitakundu/demo-mcp-server" }] },
  { id: "lost-media-detective", name: "Lost Media Detective", desc: "Turns a vague memory of a lost online video into ranked candidates with evidence links, or says not found yet. Work in progress.", tags: ["LangGraph", "LangSmith", "Tavily"], links: [{ label: "GitHub", href: "https://github.com/eshitakundu/lost-media-detective" }] },
  { id: "daily-tech-digest-live", name: "daily-tech-digest", desc: "Heym workflow that summarises top Hacker News stories with an LLM and emails a daily digest.", tags: ["Heym", "LLM", "Email"], links: [{ label: "GitHub", href: "https://github.com/eshitakundu/daily-tech-digest" }] },
  { id: "netflix-elt-dbt-live", name: "MovieLens ELT (dbt + DuckDB)", desc: "Python loads raw data into DuckDB, and dbt builds tested staging views and star-schema marts: 42 tests, CI on every push.", tags: ["dbt", "DuckDB", "CI"], links: [{ label: "GitHub", href: "https://github.com/eshitakundu/netflix-elt-dbt" }] },
  { id: "trackify", name: "Trackify", draft: true, tags: ["Python"], links: [{ label: "GitHub", href: "https://github.com/eshitakundu/Trackify" }] }
];

// Old / practice / coursework repos. Honest framing,
// not hidden in shame. Just labeled for what it is.
const TRASH_PROJECTS = [
  { name: "weather-etl-pipeline", href: "https://github.com/eshitakundu/weather-etl-pipeline" },
  { name: "ML-Lab", href: "https://github.com/eshitakundu/ML-Lab" },
  { name: "rock-paper-scissors", href: "https://github.com/eshitakundu/rock-paper-scissors" },
  { name: "PL-SQL-Practice-Programs", href: "https://github.com/eshitakundu/PL-SQL-Practice-Programs" },
  { name: "sql-queries", href: "https://github.com/eshitakundu/sql-queries" },
  { name: "predictive_models", href: "https://github.com/eshitakundu/predictive_models" },
  { name: "SalesDataAutomation", href: "https://github.com/eshitakundu/SalesDataAutomation" },
  { name: "Data-Entry-Robotic-Process-Automation-Challenge", href: "https://github.com/eshitakundu/Data-Entry-Robotic-Process-Automation-Challenge" },
  { name: "UiPath-Even-Number-Analyzer", href: "https://github.com/eshitakundu/UiPath-Even-Number-Analyzer" },
  { name: "Netflix-Revenue-and-Usage-Statistics", href: "https://github.com/eshitakundu/Netflix-Revenue-and-Usage-Statistics" },
  { name: "QuestEd (Ideathon project)", href: "https://github.com/eshitakundu/QuestEd" }
];

// ---- MEMORIES / MESSAGES ------------------------------------------------
// Rendered as a chat-thread, like reliving the text you'd have sent at the
// time. Add more entries here as more photos come in, same shape each time:
// { text, img, caption, date }. Keep `text` short and in-the-moment.

const MESSAGES = [
  {
    text: "BRICS-FS-36 participation",
    img: "assets/experiences/BRICS_attending.webp",
    caption: "BRICS-FS-36, Data Analysis & Visualization",
    date: "Nov 2024"
  },
  {
    text: "BRICS-FS-36, 2nd Prize",
    img: "assets/experiences/BRICS_winning.png",
    caption: "2nd Prize, BRICS-FS-36 International Final",
    date: "Nov 2024"
  }
];

// ---- HOME: what only the Ask agent and the build read ------------------------
const HOME = {
  oss: {
    plain: "I added on-demand MCP tool loading to AMD GAIA. In a 15-tool web-profile benchmark, it cut first-turn tool token overhead by 86%.",
    changes: [
      "Shipped on-demand MCP tool loading in v0.27.1.",
      "Fixed the MCP client so it works with servers built on the official MCP toolkit.",
      "Stopped the model's work when the app that asked for it disconnects.",
      "Kept saved tool connections up to date when GAIA's catalog changes.",
      "Passed large tool results between tools without putting them in the prompt.",
      "Added a way to measure how many tokens each connected server uses.",
      "Stopped tool configurations in the C++ version from reading other apps' saved passwords.",
      "Stopped one mistyped setting from halting every scheduled automation."
    ],
    // One pull request per line of `changes`, in order; the rest are documentation fixes.
    changePrs: [8535, 6525, 6724, 6629, 8121, 8294, 10862, 11561],
    // The full list of merged pull requests comes from js/github-data.js, refreshed daily.
    open: [],
    others: [
      { name: "CrossGL", count: "2 merged", text: "Two merged fixes to a tool that translates graphics code between languages", href: "https://github.com/CrossGL/crosstl/pulls?q=is%3Apr+author%3Aeshitakundu+is%3Amerged" },
      { name: "AI Engineering from Scratch", count: "2 merged", text: "Two merged corrections to a course, covering lesson counts and quiz answers", href: "https://github.com/rohitg00/ai-engineering-from-scratch/releases/tag/v2026.11.2" },
      { name: "OpenWA", count: "accepted answer", text: "An accepted answer explaining how to connect its MCP server to ChatGPT", href: "https://github.com/rmyndharis/OpenWA/discussions/2035" },
      { name: "Heym", count: "idea adopted", text: "I proposed its Python code node; the maintainers built it", href: "https://github.com/heymrun/heym/discussions/136" }
    ]
  },
  // Everything smaller, for the Ask agent. `tag` is where it was built.
  more: [
    { id: "jev-flow", name: "Jev Flow", href: "https://jevflow.eshita.dev", plain: "Sorts customer support messages and passes the unclear ones to a person" },
    { id: "study-buddy-mcp", name: "Study Buddy", note: "MCP server", href: "https://github.com/eshitakundu/study-buddy", plain: "Lets Claude search my study notes and past exam papers and track what I've learned" },
    { id: "github-ranker-mcp", name: "GitHub Ranker", note: "MCP server", href: "https://github.com/eshitakundu/github-ranker-remote-mcp-server", plain: "Ranks GitHub profiles against a job description" },
    { name: "Constellation", href: "https://constellation.eshita.dev", plain: "Turns any name into its own constellation, creature and tune. It also makes star maps for any date and place" },
    { id: "mcp-devops-hub", name: "DevOps Hub", note: "Team project, video", href: "https://drive.google.com/file/d/1hDGKNvoISSvxF2wnWiTTDwlYouhe_ICL/view?usp=sharing", plain: "Runs server checks from a Telegram chat. I built the chat bot and its six commands" },
    { name: "Readmit", tag: "ETHGlobal Mumbai 2026", note: "Team project", href: "https://readmit-kohl.vercel.app", plain: "Finds the step that failed in an Ethereum transaction, explains why and resends a corrected version. I built most of the web app" },
    { id: "deep-research-agent", name: "Deep Research Agent", href: "https://github.com/eshitakundu/deep-research-agent", plain: "Three AI agents research the same question and combine what they find" },
    { name: "Ebbflow", tag: "NEAR hackathon 2026", note: "Team project", href: "https://github.com/prithwish122/near-pm", plain: "A crypto exchange where sellers set a range of prices and one purchase can draw from several sellers. I built the landing page and most of the app pages" },
    { name: "Origami Verse", tag: "NEAR hackathon 2026", href: "https://multiverse-lending.vercel.app", plain: "Lets people hold crypto assets tied to different outcomes of an event and borrow against the least favourable one" },
    { id: "repobrief", name: "repobrief", href: "https://github.com/eshitakundu/repobrief", plain: "Summarises a GitHub project from its README, details and recent changes" },
    { id: "moodify", name: "MoodIfy", href: "https://moodify.eshita.dev", plain: "Suggests a song someone else shared for the mood you describe" },
    { id: "reply-radar", name: "Reply Radar", href: "https://github.com/eshitakundu/reply-radar", plain: "Finds posts on X worth replying to and drafts replies for me to review" },
    { id: "flowchart-mcp", name: "Flowchart Server", note: "MCP server", href: "https://github.com/eshitakundu/flowchart-mcp-server", plain: "Turns a written description or code into a flowchart" },
    { id: "hn-mcp", name: "Hacker News Server", note: "MCP server", href: "https://github.com/eshitakundu/hn-mcp-server", plain: "Lets AI assistants browse Hacker News" },
    { id: "mcp-api-key-server", name: "API Key Server", note: "MCP server", href: "https://github.com/eshitakundu/mcp-api-key-server", plain: "Only answers requests that carry an API key, to check what clients really send" },
    { id: "lost-media-detective", name: "Lost Media Detective", note: "In progress", href: "https://github.com/eshitakundu/lost-media-detective", plain: "Searches for a half-remembered online video and lists possible matches with links" }
  ],
  background: [
    { k: "Award", title: "Solana Blitz v10, 2nd place", text: "BLOWUP placed second among 102 projects.", href: "https://x.com/magicblock/status/2128127152495460604" },
    { k: "Experience", title: "Automation Developer and Business Analyst", text: "Federation University Australia industry program, Sep to Nov 2024. I built a bot that reads vendor receipts into Excel reports, and another that fills in online forms from PDFs.", href: "https://drive.google.com/file/d/1UYP0-IhTqH1KCa6GsnZkKMWBa8agiodJ/view?usp=sharing" },
    { k: "Award", title: "Second prize, BRICS-FS-36 Data Analysis and Visualization", text: "International final, China, 2024. I competed remotely.", href: "https://drive.google.com/file/d/1eUbbKUpUdZsSF0-W7ApcbcmyK6M2rRP9/view?usp=drive_link" },
    { k: "Result", title: "Kaggle Gemma 4 Developer Agent, top 14%", text: "Ranked 971st of 7,139 entries. I started from a public setup and added steps to reproduce each bug and check the fix.", href: "https://www.kaggle.com/eshitakun/competitions" },
    { k: "Credential", title: "Deploy ADK agents to Agent Runtime", text: "Google Cloud Labs: OnAir badge, November 2026.", href: "https://www.credly.com/badges/7c10895f-5539-4410-845c-24fc9232c6df/public_url" },
    { k: "Credential", title: "OCI 2025 AI Foundations Associate", text: "Oracle certification, July 2025.", href: "https://drive.google.com/file/d/11d-zq13ilOsTe8kAMNJ35lhlTo-YA5TA/view?usp=sharing" },
    { k: "Credential", title: "ETHGlobal Mumbai 2026 participation", text: "Submitted the project Readmit, November 2026.", href: "https://drive.google.com/file/d/15Z3XL7zFCN_IjayL8hhRQXTZshDB5Z0m/view?usp=sharing" },
    { k: "Award", title: "Top 100, UnvibeCode Engineering Challenge", text: "Alphashots.ai, Cohort 3, 2026. Rank 88. Certificate of open-source contribution.", href: "assets/certs/unvibecode-cohort3-certificate.pdf" },
    { k: "Award", title: "Top 50 Learner", text: "Federation University Australia, Feb 2026.", href: "https://drive.google.com/file/d/1GGTMfMh05PWTjIRcA4W3HnQFWSENJk-e/view" },
    { k: "Education", title: "B.Tech, Computer Science and Engineering", text: "Sister Nivedita University, 2022 to 2026. CGPA 8.80 out of 10.", href: "resume.html" }
  ]
};
