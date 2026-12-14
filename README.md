# My skills

Claude Code skills by **kosurinagatarun**, one folder per skill, grouped by category under `skills/` (78 skills).

## Install

Claude Code looks for skills one level deep, so copy the skill folders, not the category folders.

On Windows, all at once:

```powershell
git clone https://github.com/kosurinagatarun/my-skills.git $env:TEMP\my-skills
New-Item -ItemType Directory -Force $HOME\.claude\skills | Out-Null
Get-ChildItem $env:TEMP\my-skills\skills\*\* -Directory | Copy-Item -Destination $HOME\.claude\skills -Recurse -Force
```

On Linux or a VPS:

```bash
git clone https://github.com/kosurinagatarun/my-skills.git /tmp/my-skills
mkdir -p ~/.claude/skills
cp -r /tmp/my-skills/skills/*/* ~/.claude/skills/
```

One category only: change the first `*` to its name, for example `skills\design-ui\*`.
One skill only: copy just its folder, for example `skills\design-ui\velbee-design`. For a single project, copy it into
that project's `.claude\skills\` instead. Restart Claude Code afterwards.

The `seo` skill installs its Python tools on first use (`requirements.txt`); they are not stored here.

## Skills

| Category | Folder | Skills |
| --- | --- | --- |
| Design and websites | [skills/design-ui/](skills/design-ui/) | 4 |
| Video and images | [skills/video-images/](skills/video-images/) | 4 |
| SEO | [skills/seo-suite/](skills/seo-suite/) | 36 |
| Blog | [skills/blog-suite/](skills/blog-suite/) | 32 |
| Sales and research | [skills/sales-research/](skills/sales-research/) | 2 |

### Design and websites (4)

| Skill | What it does |
|---|---|
| [hallmark](skills/design-ui/hallmark/SKILL.md) | Design skill for websites and new pages that look designed, not generated. |
| [healthcare-platform-design](skills/design-ui/healthcare-platform-design/SKILL.md) | Design and build ultra-modern, distinctive, mobile-responsive healthcare websites and platforms - hospital and clinic sites, doctor/appointment booking, telemed |
| [showcase-web-design](skills/design-ui/showcase-web-design/SKILL.md) | Design and build websites, landing pages and single sections at showcase quality, mobile first, in any industry: 11 art directions, 40 palettes, section recipes, pop-up forms, Tabler icons. |
| [velbee-design](skills/design-ui/velbee-design/SKILL.md) | The VelBEE CRM brand and UI kit: tokens, components, the Workspace, Console, Admin, Website and Mobile designs, and the checks that keep them consistent. |

### Video and images (4)

| Skill | What it does |
|---|---|
| [askvi-video](skills/video-images/askvi-video/SKILL.md) | AskVi video style v1: bright, type-led motion graphics with real app screens, sound and music, no person on screen. |
| [askvi-video-v2](skills/video-images/askvi-video-v2/SKILL.md) | AskVi video style v2: voice-led explainer with big two-tier captions, floating app screens, royal navy to white. |
| [askvi-video-v3](skills/video-images/askvi-video-v3/SKILL.md) | AskVi video style v3: the owner as presenter. Plan, free cartoon demo, then the real presenter on Higgsfield and a full edit (real app in a 3D iPhone, captions, effects, music). |
| [banana](skills/video-images/banana/SKILL.md) | Plan, generate, edit, compare, and review images with Google Gemini (Nano Banana) image models, with an exact plan and explicit approval before every paid call. |

### SEO (36)

`seo` is the main one; the others build on it.

| Skill | What it does |
|---|---|
| [seo](skills/seo-suite/seo/SKILL.md) | Comprehensive SEO analysis for any website or business type. |
| [seo-agentic](skills/seo-suite/seo-agentic/SKILL.md) | Audit and fix agent readiness: the Lighthouse Agentic Browsing fraction, accessibility tree for agents, robots.txt and Content-Signal for AI agents, WAF treatme |
| [seo-ahrefs](skills/seo-suite/seo-ahrefs/SKILL.md) | Ahrefs API analyst (extension). |
| [seo-audit](skills/seo-suite/seo-audit/SKILL.md) | Run a full-site SEO audit and return a scored, prioritized report. |
| [seo-backlinks](skills/seo-suite/seo-backlinks/SKILL.md) | Analyze a site's backlink profile, anchors, toxic signals, competitors, gaps, and disavow candidates. |
| [seo-bing](skills/seo-suite/seo-bing/SKILL.md) | Bing Webmaster Tools + IndexNow extension. |
| [seo-cluster](skills/seo-suite/seo-cluster/SKILL.md) | Cluster keywords by SERP overlap and design hub-and-spoke content architecture with internal links. |
| [seo-competitor-pages](skills/seo-suite/seo-competitor-pages/SKILL.md) | Generate SEO-optimized competitor comparison and alternatives pages. |
| [seo-content](skills/seo-suite/seo-content/SKILL.md) | Evaluate page content for usefulness, E-E-A-T, readability, thinness, and AI citation readiness, plus last-mile draft cleanup (AI-typical phrasing and invisible |
| [seo-content-brief](skills/seo-suite/seo-content-brief/SKILL.md) | Generate competitive SEO content briefs with per-section word counts, competitor scoring, keyword placement guidance, and page-type templates. |
| [seo-dataforseo](skills/seo-suite/seo-dataforseo/SKILL.md) | Live SEO data via DataForSEO MCP server: SERP analysis, keyword research (volume, difficulty, intent, trends), backlink profiles, on-page analysis, competitor a |
| [seo-drift](skills/seo-suite/seo-drift/SKILL.md) | SEO drift monitoring: capture baselines of SEO-critical elements, detect changes, and track regressions over time. |
| [seo-ecommerce](skills/seo-suite/seo-ecommerce/SKILL.md) | Analyze ecommerce SEO across product pages, product schema, Shopping visibility, marketplace signals, and keyword gaps. |
| [seo-firecrawl](skills/seo-suite/seo-firecrawl/SKILL.md) | Full-site crawling, scraping, and site mapping via Firecrawl MCP. |
| [seo-flow](skills/seo-suite/seo-flow/SKILL.md) | FLOW framework integration: evidence-led SEO using the Find → Leverage → Optimize → Win loop. |
| [seo-geo](skills/seo-suite/seo-geo/SKILL.md) | Audit and improve content for AI Overviews and answer engines, including citability, entity clarity, crawler access, brand signals, and passage structure. |
| [seo-geo-aeo](skills/seo-suite/seo-geo-aeo/SKILL.md) | Full-featured SEO, GEO, and AEO website audit tool. |
| [seo-google](skills/seo-suite/seo-google/SKILL.md) | Google SEO APIs: Search Console (Search Analytics, URL Inspection, Sitemaps), PageSpeed Insights v5, CrUX field data with 25-week history, Indexing API v3, and  |
| [seo-hreflang](skills/seo-suite/seo-hreflang/SKILL.md) | Hreflang and international SEO audit, validation, and generation. |
| [seo-image-gen](skills/seo-suite/seo-image-gen/SKILL.md) | AI image generation for SEO assets: OG/social preview images, blog hero images, schema images, product photography, infographics. |
| [seo-images](skills/seo-suite/seo-images/SKILL.md) | Image optimization analysis for SEO and performance. |
| [seo-local](skills/seo-suite/seo-local/SKILL.md) | Audit local SEO, including Google Business Profile, NAP consistency, citations, reviews, local schema, location pages, and multi-location structure. |
| [seo-maps](skills/seo-suite/seo-maps/SKILL.md) | Maps intelligence for local SEO: geo-grid rank tracking, GBP profile auditing via API, review intelligence across Google/Tripadvisor/Trustpilot, cross-platform  |
| [seo-matomo](skills/seo-suite/seo-matomo/SKILL.md) | Matomo Reporting API extension. |
| [seo-page](skills/seo-suite/seo-page/SKILL.md) | Analyze one supplied URL across on-page, content, technical metadata, schema, images, and performance. |
| [seo-plan](skills/seo-suite/seo-plan/SKILL.md) | Strategic SEO planning for new or existing websites. |
| [seo-posthog](skills/seo-suite/seo-posthog/SKILL.md) | PostHog MCP extension. |
| [seo-profound](skills/seo-suite/seo-profound/SKILL.md) | Profound LLM citation tracker (extension). |
| [seo-programmatic](skills/seo-suite/seo-programmatic/SKILL.md) | Programmatic SEO planning and analysis for pages generated at scale from data sources. |
| [seo-schema](skills/seo-suite/seo-schema/SKILL.md) | Detect, validate, or generate Schema.org JSON-LD for a supplied page or entity. |
| [seo-seranking](skills/seo-suite/seo-seranking/SKILL.md) | SE Ranking AI visibility analyst (extension). |
| [seo-shopify](skills/seo-suite/seo-shopify/SKILL.md) | Uncapped, sitemap-complete crawl of a Shopify storefront using the merchant's Crawler Access signature from a project-local .shopify-env, feeding the standard s |
| [seo-sitemap](skills/seo-suite/seo-sitemap/SKILL.md) | Analyze existing XML sitemaps or generate new ones with industry templates. |
| [seo-sxo](skills/seo-suite/seo-sxo/SKILL.md) | Diagnose search-experience and intent mismatches using SERP page types, user stories, and persona scoring. |
| [seo-technical](skills/seo-suite/seo-technical/SKILL.md) | Audit technical SEO across crawlability, indexability, security, URLs, mobile, Core Web Vitals, rendering, structured data, and IndexNow. |
| [seo-unlighthouse](skills/seo-suite/seo-unlighthouse/SKILL.md) | Multi-page Lighthouse audit via the MIT-licensed Unlighthouse CLI. |

### Blog (32)

`blog` is the main one; the others build on it.

| Skill | What it does |
|---|---|
| [blog](skills/blog-suite/blog/SKILL.md) | Full-lifecycle blog engine with 31 sub-skills, 12 templates, 100-point scoring, and 5 agents. |
| [blog-analyze](skills/blog-suite/blog-analyze/SKILL.md) | Score one blog post (or a folder of posts) on a 5-category 100-point scale covering content quality, SEO, E-E-A-T, technical elements, and AI citation readiness |
| [blog-audio](skills/blog-suite/blog-audio/SKILL.md) | Paid Gemini TTS audio for a finished blog post: summary, full read-aloud, or two-speaker dialogue, with an MP3 and an HTML5 embed. |
| [blog-audit](skills/blog-suite/blog-audit/SKILL.md) | Full-site blog health assessment scanning all blog files for quality scores, orphan pages, topic cannibalization, stale content, and AI citation readiness. |
| [blog-brand](skills/blog-suite/blog-brand/SKILL.md) | Establish durable brand and voice context for cross-skill consumption. |
| [blog-brief](skills/blog-suite/blog-brief/SKILL.md) | Create a content brief for ONE planned post: target and secondary keywords, search intent, template choice, competitor gaps from the live SERP, sourced statisti |
| [blog-calendar](skills/blog-suite/blog-calendar/SKILL.md) | Build a dated monthly or quarterly editorial calendar: which posts to publish or review when, content mix, templates, distribution timing, and a material-change |
| [blog-cannibalization](skills/blog-suite/blog-cannibalization/SKILL.md) | Detect keyword cannibalization across blog posts by extracting primary keywords from titles and headings, clustering semantically similar targets, and flagging  |
| [blog-chart](skills/blog-suite/blog-chart/SKILL.md) | Internal capability, not user-invocable: the orchestrator calls it while running blog-write or blog-rewrite to turn research data into dark-mode compatible inli |
| [blog-cluster](skills/blog-suite/blog-cluster/SKILL.md) | Semantic topic cluster planning and automated execution engine for claude-blog. |
| [blog-decay](skills/blog-suite/blog-decay/SKILL.md) | Compare two Google Search Console page exports (current vs previous period) to flag pages whose clicks or impressions fell by a chosen threshold, with a triage  |
| [blog-discourse](skills/blog-suite/blog-discourse/SKILL.md) | Research what people are actually saying about a topic in the last 30 days across Reddit, X / Twitter, YouTube, Hacker News, dev.to, Medium, and other public di |
| [blog-factcheck](skills/blog-suite/blog-factcheck/SKILL.md) | Verify statistics and claims in blog posts by fetching cited source URLs and checking if the claimed data actually appears on the page. |
| [blog-flow](skills/blog-suite/blog-flow/SKILL.md) | FLOW framework integration for bloggers. |
| [blog-geo](skills/blog-suite/blog-geo/SKILL.md) | Audit one blog post file for AI-citation readiness (self-contained, sourced passages, entity clarity, structure, crawler access) and score it with an internal 0 |
| [blog-google](skills/blog-suite/blog-google/SKILL.md) | Credentialed Google API calls for a blog: PageSpeed Insights, CrUX history, Search Console performance and URL Inspection, GA4 organic traffic, Cloud NLP entiti |
| [blog-image](skills/blog-suite/blog-image/SKILL.md) | Paid Gemini image generation for blog heroes, inline illustrations, and OG cards (direct API by default, optional MCP for edits). |
| [blog-locale-audit](skills/blog-suite/blog-locale-audit/SKILL.md) | Read-only audit of a folder of existing multilingual blog posts: translation coverage, parity, hreflang and canonical consistency, meta-tag parity, and stale tr |
| [blog-localize](skills/blog-suite/blog-localize/SKILL.md) | Deep cultural adaptation of an already translated blog post for one target market: local examples, CTAs, legal references, statistic sources, and formality (Sie |
| [blog-multilingual](skills/blog-suite/blog-multilingual/SKILL.md) | One-command multilingual blog creation. |
| [blog-notebooklm](skills/blog-suite/blog-notebooklm/SKILL.md) | Query a user's Gemini Notebook (formerly NotebookLM) for source-grounded answers through a logged-in browser session on their Google account. |
| [blog-outline](skills/blog-suite/blog-outline/SKILL.md) | SERP-informed outline generation with H2/H3 heading hierarchy, competitive content gap analysis, section-by-section word count targets, chart and image placemen |
| [blog-persona](skills/blog-suite/blog-persona/SKILL.md) | Create and manage writing personas with NNGroup 4-dimension tone framework (Funny-Serious, Formal-Casual, Respectful-Irreverent, Enthusiastic-Matter-of-fact). |
| [blog-repurpose](skills/blog-suite/blog-repurpose/SKILL.md) | Turn an existing blog post into draft text for other channels: X threads, LinkedIn posts, Threads/Bluesky, short-video scripts, YouTube scripts, Reddit posts, n |
| [blog-rewrite](skills/blog-suite/blog-rewrite/SKILL.md) | Rewrite and optimize existing blog posts for Google SEO (E-E-A-T, helpful content) and AI citation visibility as one SEO discipline. |
| [blog-schema](skills/blog-suite/blog-schema/SKILL.md) | Generate JSON-LD for ONE blog post (BlogPosting with Person, Organization, BreadcrumbList, ImageObject, VideoObject; FAQPage only as optional entity markup) in  |
| [blog-seo-check](skills/blog-suite/blog-seo-check/SKILL.md) | Post-writing SEO validation with pass/fail checklist covering title tag clarity and uniqueness, meta description quality, heading hierarchy, internal/external l |
| [blog-strategy](skills/blog-suite/blog-strategy/SKILL.md) | Build a blog-level strategy for a niche or business: audience segments, 3-5 content pillars with hub-and-spoke clusters, competitive gaps, measurement plan, and |
| [blog-style](skills/blog-suite/blog-style/SKILL.md) | Measure writing-style statistics (sentence length, vocabulary, transitions, phrasing) from 5 to 10 posts you or your client wrote, and produce a voice profile f |
| [blog-taxonomy](skills/blog-suite/blog-taxonomy/SKILL.md) | Suggest tags and categories for a blog post from its content, audit a site's tag and category health, and, only after the user approves a shown plan, sync tags  |
| [blog-translate](skills/blog-suite/blog-translate/SKILL.md) | Translate existing blog posts into one or more target languages with SEO-optimized localization. |
| [blog-write](skills/blog-suite/blog-write/SKILL.md) | Write a new blog article from scratch for Google rankings and AI citations, then take it through the delivery gates. |

### Sales and research (2)

| Skill | What it does |
|---|---|
| [lead-reach](skills/sales-research/lead-reach/SKILL.md) | Bring in web-design clients end to end: 8 lead sources (intent posts via Agent Reach, Google Maps and OpenStreetMap local businesses, hiring, inbound, partners, past leads, tenders, new businesses), website audit and printable free-check report, industry packages, proposals, objection answers, daily sales list and funnel maths. Based on Agent Reach (MIT). |
| [reverse-engineer-anything](skills/sales-research/reverse-engineer-anything/SKILL.md) | Reverse engineer native, managed, Electron/JavaScript, packaged, firmware, and browser targets with REA, and build agent environments (AgentEnv bundles) of web  |

## Video skills

Three AskVi video styles, one skill each. Say **v1**, **v2** or **v3** with the content of the reel.

| Skill | Look | Person on screen | Higgsfield credits |
|---|---|---|---|
| `askvi-video` | Bright, big bold words, real app screens | None | 0 |
| `askvi-video-v2` | Dark royal blue, two-tier captions, voiceover | None (voice only) | about 1-2 for the voice |
| `askvi-video-v3` | The owner as presenter, real app in a 3D iPhone | Yes | about 55 for 30 s, 100-115 for 1 minute, quoted and approved first |

What they need:

- [HyperFrames](https://www.npmjs.com/package/hyperframes) (`npx hyperframes`) renders the films.
- `skills/video-images/askvi-video/scripts/setup.sh` installs ffmpeg and the Python tools once into
  `/root/.cache/askvi-video-tools` (or the folder in `ASKVI_VIDEO_TOOLS`).
- v2 voices, v3 presenter, voice and music use the Higgsfield connector.
- The skills were built on the AskVi server: paths such as `/root/askvi-private/...` and
  `/home/askvi/app/src` (the live app, the source of every screen and claim) point there.
  On another computer, change them to where the app and the marketing folder live.

Rules every reel keeps: real app screens only (never mock-ups), every claim checked against the
app, no Higgsfield credits spent without the owner's yes to a quoted figure, nothing posted or
scheduled by Claude, AI-content labels left on. The starter sounds and music are stand-ins:
download or generate fresh ones for each real video (Epidemic Sound licences are per video).

## Templates

Complete multi-page website templates built with the `showcase-web-design` skill, one per
industry, under `templates/`. Plain static HTML with no build step: open `index.html` in a
browser to preview. Each has its own footer and themed form controls, calendar and scrollbars.

| Folder | Site type | Look | Fonts |
|---|---|---|---|
| [templates/hospital](templates/hospital/index.html) | Multi-speciality hospital | Colour-block hero with carved corners and an appointment finder | Inter Tight, Inter |
| [templates/doctor](templates/doctor/index.html) | Single doctor's practice | Headline carved into a portrait photo | Plus Jakarta Sans |
| [templates/clinic](templates/clinic/index.html) | Healthcare / dental clinic | Hanging portrait gallery hero | Poppins |
| [templates/gym](templates/gym/index.html) | Gym and fitness club | Dark, giant-word hero | Archivo Black, Urbanist |
| [templates/sports](templates/sports/index.html) | Sports club / academy | Sharp hero with crossing ribbons | Archivo, Inter |
| [templates/saas-mobile-app](templates/saas-mobile-app/index.html) | Mobile app landing page | Pastel hero, phone mock-ups built in CSS | Inter Tight, Inter |
| [templates/restaurant](templates/restaurant/index.html) | Restaurant and bar | Full-colour crimson hero card, tabbed menu with prices | Outfit |
| [templates/real-estate](templates/real-estate/index.html) | Real-estate agency | Editorial hero with a working property search | Source Sans 3 |
| [templates/ecommerce](templates/ecommerce/index.html) | Online shop | Fan of tilted product cards, cart drawer, quick view, login | Poppins |
| [templates/school](templates/school/index.html) | K-12 school | Pupils in coloured arch shapes, hard-edged playful style | Urbanist |

### Reusing a template

Each folder holds the pages plus:

| File | What it is |
|---|---|
| `assets/theme.css` | This site's colours, fonts, corner radius and page styles. Change this |
| `assets/page.js` | This site's own behaviour (filters, cart, search) |
| `assets/base.css`, `assets/ui.js` | Shared layout, pop-ups and themed controls. The same in every template |

1. Copy the whole folder into your project and open `index.html`.
2. Read the comment block at the top: it lists the pages and everything to replace.
3. Change the tokens in `:root` in `assets/theme.css`, including the `--sb-*` scrollbar
   colours. `skills/design-ui/showcase-web-design/references/palettes.md` has 40 ready palettes.
4. The header, footer and pop-ups are repeated in every page, so edit them in all pages
   (search and replace across the folder).
5. Before going live, replace:
   - the stock photos (they load from Unsplash and are for drafts only),
   - everything tagged "Sample" (reviews, numbers, names, logos, prices),
   - phone, email, address and opening hours,
   - the form submit `TODO` in the scripts, which must be connected to your own booking,
     email or CRM endpoint. Forms do not send anything until you do this.

## Licences

Folders that carry a `LICENSE` or `LICENSE.txt` keep it as their terms require.
