// ============================================================
// All site content lives here. Edit this file, then run the build.
// ============================================================

const CONTACT = {
  email: "eshita.kundu.2026@gmail.com",
  linkedin: "https://linkedin.com/in/eshitakundu",
  github: "https://github.com/eshitakundu"
};

// ---- PROJECTS AND HOME PAGE TEXT --------------------------------------------
// The home page, each project's page and the Ask agent all read this.
// Every number was checked against its public repo or result file, December 2026.
// Each project needs assets/media/<id>.mp4, <id>-s.mp4 (half size) and <id>.webp (its first frame), 16:10.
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

// ---- WHAT ONLY THE ASK AGENT READS -------------------------------------------
// The home page shows its own shorter wording, in SITE.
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
    dates: "Sep 2024 - Nov 2024",
    role: "Automation Developer & Business Analyst (Top 50 Learner award)",
    bullets: [
      "Gathered requirements from client documents and authored Process Design Documents (PDDs) across Agile sprints, owning testing and stakeholder sign-off.",
      "Built a UiPath web-automation bot that turns PDF data into submitted online forms.",
      "Automated vendor receipt processing with OCR and intelligent document processing (UiPath Document Understanding) into Excel reports. In the programme's simulated business problem it beat the set benchmark, saving 10+ hours a week with 70% fewer errors."
    ]
  }
];

const AWARDS = [
  "Second prize, BRICS-FS-36 Data Analysis & Visualization (International final, China, 2024, competed remotely)",
  "EL Excellence Award - Top 50 Learner (Federation University Australia, Feb 2026)",
  "Solana Blitz v10, 2nd place: BLOWUP placed second among 102 projects.",
  "Kaggle Gemma 4 Developer Agent, top 14%: Ranked 971st of 7,139 entries. I started from a public setup and added steps to reproduce each bug and check the fix.",
  "Deploy ADK agents to Agent Runtime: Google Cloud Labs: OnAir badge, November 2026.",
  "OCI 2025 AI Foundations Associate: Oracle certification, July 2025.",
  "ETHGlobal Mumbai 2026 participation: Submitted the project Readmit, November 2026.",
  "Top 100, UnvibeCode Engineering Challenge: Alphashots.ai, Cohort 3, 2026. Rank 88. Certificate of open-source contribution."
];

// Same groups and wording as the résumé.
const SKILLS = {
  "AI and agents": ["MCP (Python SDK, FastMCP)", "tool calling", "RAG", "prompt engineering", "LLM evals", "guardrails", "LangGraph"],
  "LLMs and retrieval": ["Claude", "OpenRouter", "NVIDIA NIM", "embeddings", "FAISS"],
  "Engineering": ["Python", "TypeScript", "JavaScript", "SQL", "FastAPI", "Pydantic", "React", "PostgreSQL", "GitHub Actions"],
  "Cloud and testing": ["Docker", "Cloudflare Workers", "pytest", "Playwright", "Claude Code"]
};

const OSS = {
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
  // The full list of merged pull requests comes from js/github-data.js, refreshed daily.
  open: [],
  others: [
    { name: "CrossGL", count: "2 merged", text: "Two merged fixes to a tool that translates graphics code between languages" },
    { name: "AI Engineering from Scratch", count: "2 merged", text: "Two merged corrections to a course, covering lesson counts and quiz answers" },
    { name: "OpenWA", count: "accepted answer", text: "An accepted answer explaining how to connect its MCP server to ChatGPT" },
    { name: "Heym", count: "idea adopted", text: "I proposed its Python code node; the maintainers built it" }
  ]
};

// The smaller projects. `tag` is where it was built.
const MORE = [
  { id: "jev-flow", name: "Jev Flow",
    plain: "Sorts customer support messages and passes the unclear ones to a person",
    desc: "Support-triage inbox where an LLM answers typed questions and a deterministic, tested policy routes each message, with human review below a confidence threshold. Changing the threshold reroutes instantly without a new model call.",
    tags: ["TypeScript", "Next.js", "Zod", "React Flow", "Human-in-the-loop"],
    links: [["Live", "https://jevflow.eshita.dev"], ["GitHub", "https://github.com/eshitakundu/jev-flow"]] },
  { id: "study-buddy-mcp", name: "Study Buddy", kind: "mcp-server",
    plain: "Lets Claude search my study notes and past exam papers and track what I've learned",
    desc: "Python MCP server exposing 13 tools, 3 resources, and 4 prompts across the full set of MCP primitives, giving Claude structured, path-traversal-safe access to personal study notes and past-year question papers, with PDF, DOCX, and image support. SQLite-backed mastery tracking with fuzzy topic matching prevents silent duplicate topics. Built for the Codédex Monthly Challenge, June 2026.",
    tags: ["Python", "MCP", "SQLite", "Pydantic", "uv"],
    links: [["GitHub", "https://github.com/eshitakundu/study-buddy"]] },
  { id: "github-ranker-mcp", name: "GitHub Ranker", kind: "mcp-server",
    plain: "Ranks GitHub profiles against a job description",
    desc: "A remote MCP server that ranks GitHub candidates against job requirements using FastMCP + the GitHub API.",
    tags: ["Python", "GitHub API", "MCP", "FastMCP", "httpx", "Render"],
    links: [["GitHub", "https://github.com/eshitakundu/github-ranker-remote-mcp-server"]] },
  { name: "Constellation",
    plain: "Turns any name into its own constellation, creature and tune. It also makes star maps for any date and place",
    links: [["Open", "https://constellation.eshita.dev"]] },
  { id: "mcp-devops-hub", name: "DevOps Hub",
    plain: "Runs server checks from a Telegram chat. I built the chat bot and its six commands",
    desc: "Team-built DevOps job runner where I built the OpenClaw agent layer: a Telegram bot and 6 fixed, argument-free skills for network, system, and login checks, job-status reports, and failed-job log analysis.",
    tags: ["OpenClaw", "Telegram Bot", "Agent Skills", "Node.js", "REST APIs"],
    links: [["GitHub", "https://github.com/Mouli51ch/Devops-Automation/tree/feature/openclaw-agent"], ["Demo", "https://drive.google.com/file/d/1hDGKNvoISSvxF2wnWiTTDwlYouhe_ICL/view?usp=sharing"]] },
  { name: "Readmit", tag: "ETHGlobal Mumbai 2026",
    plain: "Finds the step that failed in an Ethereum transaction, explains why and resends a corrected version. I built most of the web app",
    links: [["Open", "https://readmit-kohl.vercel.app"]] },
  { id: "deep-research-agent", name: "Deep Research Agent",
    plain: "Three AI agents research the same question and combine what they find",
    desc: "Multi-agent research orchestration on Heym. Three agents (web search, document analysis, trend analysis) run on the same question at once, then fold their findings into one brief.",
    tags: ["Python", "Multi-Agent", "LLM", "Tavily", "NVIDIA NIM", "Agentic AI"],
    links: [["GitHub", "https://github.com/eshitakundu/deep-research-agent"]] },
  { name: "Ebbflow", tag: "NEAR hackathon 2026",
    plain: "A crypto exchange where sellers set a range of prices and one purchase can draw from several sellers. I built the landing page and most of the app pages",
    links: [["Open", "https://github.com/prithwish122/near-pm"]] },
  { name: "Origami Verse", tag: "NEAR hackathon 2026",
    plain: "Lets people hold crypto assets tied to different outcomes of an event and borrow against the least favourable one",
    links: [["Open", "https://multiverse-lending.vercel.app"]] },
  { id: "repobrief", name: "repobrief",
    plain: "Summarises a GitHub project from its README, details and recent changes",
    desc: "Understand any GitHub repo in seconds: metadata, README and recent commits, summarised by a free OpenRouter model or as a facts-only brief. Clear errors, tests, CI.",
    tags: ["Python", "httpx", "GitHub API", "OpenRouter", "pytest"],
    links: [["GitHub", "https://github.com/eshitakundu/repobrief"]] },
  { id: "moodify", name: "MoodIfy",
    plain: "Suggests a song someone else shared for the mood you describe",
    desc: "Community music TV: tell it how you feel and get a song someone shared for that feeling. Free LLM mood reader with keyword fallback, TF-IDF retrieval and layered moderation.",
    tags: ["Python", "FastAPI", "OpenRouter", "Cloudflare Workers + D1"],
    links: [["Live", "https://moodify.eshita.dev"], ["GitHub", "https://github.com/eshitakundu/MoodIfy"]] },
  { id: "reply-radar", name: "Reply Radar",
    plain: "Finds posts on X worth replying to and drafts replies for me to review",
    desc: "Local tool that finds X posts worth replying to and drafts replies in your voice with a free LLM. It cleans, scores and de-duplicates imported posts, falls back between free models when one is busy, and never posts for you: you review each draft and post it yourself.",
    tags: ["JavaScript", "Node.js", "OpenRouter", "Playwright"],
    links: [["GitHub", "https://github.com/eshitakundu/reply-radar"]] },
  { id: "flowchart-mcp", name: "Flowchart Server", kind: "mcp-server",
    plain: "Turns a written description or code into a flowchart",
    desc: "MCP server that lets Claude generate academic-quality flowcharts from natural language or code.",
    tags: ["Python", "SVG", "Graphviz", "MCP", "Automation"],
    links: [["GitHub", "https://github.com/eshitakundu/flowchart-mcp-server"]] },
  { id: "hn-mcp", name: "Hacker News Server", kind: "mcp-server",
    plain: "Lets AI assistants browse Hacker News",
    desc: "MCP server that exposes Hacker News as tools, resources, and prompts, built on the official Python MCP SDK.",
    tags: ["Python", "Hacker News", "MCP", "Model Context Protocol"],
    links: [["GitHub", "https://github.com/eshitakundu/hn-mcp-server"]] },
  { id: "mcp-api-key-server", name: "API Key Server", kind: "mcp-server",
    plain: "Only answers requests that carry an API key, to check what clients really send",
    desc: "Tiny MCP server that only answers requests carrying an API key, for checking what clients and tunnels really send.",
    tags: ["Python", "MCP", "Auth"],
    links: [["GitHub", "https://github.com/eshitakundu/mcp-api-key-server"]] },
  { id: "lost-media-detective", name: "Lost Media Detective",
    plain: "Searches for a half-remembered online video and lists possible matches with links",
    desc: "Turns a vague memory of a lost online video into ranked candidates with evidence links, or says not found yet. Work in progress.",
    tags: ["LangGraph", "LangSmith", "Tavily"],
    links: [["GitHub", "https://github.com/eshitakundu/lost-media-detective"]] }
];
