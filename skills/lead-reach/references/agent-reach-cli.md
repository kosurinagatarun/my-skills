# Agent Reach CLI – reference

Cloned and adapted from the Agent Reach skill (MIT, © 2025 Agent Eyes,
https://github.com/Panniantong/Agent-Reach): `SKILL_en.md`, `references/sessions.md`,
`references/maintenance.md`, `references/capabilities.md` and `docs/install.md`. See
`../LICENSE-agent-reach.txt`. Upstream changes often; when a command here disagrees with
`agent-reach channels`, the CLI wins.

## Install (only after the user agrees)

> ⚠️ The PyPI package named `agent-reach` is **not** this project. Install only from GitHub.

1. `agent-reach version`: prints JSON → installed (go to Update). Not found → continue.
2. `uv --version` fails → tell the user you are installing uv (a small installer, no admin password):
   - Windows: `powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"`
   - macOS / Linux: `curl -LsSf https://astral.sh/uv/install.sh | sh`
3. Install and set up:
   ```bash
   uv tool install https://github.com/Panniantong/Agent-Reach/releases/latest/download/agent-reach.zip
   agent-reach setup
   ```
   Not found afterwards → `uv tool update-shell`, open a new shell.
4. Show `result.installation_report.markdown` to the user as is.

Update: `agent-reach update` (after the user agrees). Check only: `agent-reach update --check`.

## Usage

```bash
agent-reach channels                      # actions and params per channel
agent-reach <channel> <action> [args]     # e.g. agent-reach reddit search "need a website" --limit 20
agent-reach read <url>                    # picks the channel from the URL
```

If an Agent Reach **MCP server** is mounted in the session (tools like `search`, `read`,
`people_resolve`, `trend_scan`), use those tools directly instead of the shell.

Every command prints one JSON object:
- `ok: true` → `items[]`, each with `title / url / author / published_at / text` (+ upstream `raw`).
- `ok: false` → branch on `error.code`, follow `error.hint`.

Channels not added yet fall back to anonymous public web (`backend: public-web`).
`--backend public-web` forces that; `--backend <name>` picks a site tool. A platform name or
link never triggers install or login by itself.

## Channels (lead-gen view)

| Channel | Tier | Actions | Needs | Lead use |
|---|---|---|---|---|
| reddit | optional | search, read (post + comments), subreddit | login | ★ intent leads |
| twitter | experimental | search, profile, tweets, thread | login | ★ intent leads |
| instagram | experimental | search users, profile, posts | login | local businesses, bios with no link |
| facebook | experimental | search, profile | login | local businesses, pages with no site |
| linkedin | optional | jobs, read job | public jobs: none | hiring leads |
| web | default | search, read | none | fallback for everything |
| youtube | default | search, info, subtitles, transcribe | transcribe: Groq/OpenAI key | niche research |
| github | default | repo search, read repo / issue / PR | none | dev-tool / SaaS founders |
| v2ex, bilibili, xiaohongshu, xueqiu, boss, xiaoyuzhou | mixed | Chinese platforms | varies | only for China-market leads |

Default = installed by `setup`; optional = `agent-reach add <channel>`; experimental = works but
the platform blocks harder and it may break at any time.

Limits worth knowing: no unified comment action for YouTube/Instagram/Facebook; Reddit and X do
not guarantee full comment trees; Facebook search returns snippets, which are not full posts. Say
what you actually got (snippet vs body vs comments).

## Error codes

| error.code | What to do |
|---|---|
| `NEED_SETUP` | Missing dependency or key: `agent-reach add <channel>` as hinted; keys are entered by the user via `agent-reach configure <key>` |
| `NEED_LOGIN` | Keep existing results; tell the user. `agent-reach login <channel>` opens a window where **they** log in |
| `UPSTREAM_BROKEN` | Platform temporarily broken. Tell the user which platform. Offer `agent-reach update` once only if the message points to an outdated tool |
| `TIMEOUT` | `agent-reach doctor --text`; do not retry in a loop |
| `RATE_LIMITED` | Wait `retry_after_seconds`; do not switch backends |
| `PLATFORM_BLOCKED` | Captcha / risk check. Stop; the user resolves it on the official site |
| `BUSY` | Browser queue full or a login window is open. Retry later |
| `NOT_FOUND` | Wrong link or ID |
| `BAD_INPUT` | Wrong args: `agent-reach channels` |

On `PLATFORM_BLOCKED`, `RATE_LIMITED`, `NEED_LOGIN` or `BUSY`, stop. Never retry with other
accounts, backends or browsers.

## Dedicated browser and logins

- All browser channels share one dedicated browser (CloakBrowser, else installed Chrome), separate
  from the user's everyday Chrome. Headless by default; closes after 10 idle minutes.
- Concurrency: up to 2 calls per platform and 4 in total; same-platform searches at least 10 s apart.
  For lead runs, keep searches sequential per platform and modest in number.
- First use of a site: if the user's Chrome is connected to the OpenCLI extension, that site's
  cookies (only that site) are copied once into the dedicated browser. **That is usually the
  user's main account.** Recommend switching to a spare account: `agent-reach logout <channel>`,
  then `agent-reach login <channel>` and the user logs into the spare account themselves.
- Several source browsers: `agent-reach browser profiles`, then `agent-reach browser use <ID>`.
- Re-copy a login without a window: `agent-reach login <channel> --import-existing`.
- `logout` / `remove` clear that site's login; it is not auto-copied again afterwards.

## Manage

| User says | Run |
|---|---|
| Add / remove a platform | `agent-reach add <channel>` / `agent-reach remove <channel>` |
| Log in / switch account / log out | `agent-reach login <channel>` / `agent-reach logout <channel>` |
| Status | `agent-reach doctor --text`; live test `agent-reach check <channel> --text` |
| Update | `agent-reach update` (after they agree) |
| Uninstall | `agent-reach uninstall --dry-run`, show it, then `agent-reach uninstall` on yes |
| Browser problems | `agent-reach browser status` / `browser setup` / `browser stop`; `browser setup --retry-cloak` |
| Port conflict (`Port <n> belongs to an unmanaged browser`) | Do not kill their program; with consent `agent-reach configure browser-port <free port>` |
| Keys / proxy | `agent-reach configure groq-key | openai-key | proxy | github-token`: the user types the value in their own terminal, never in chat |

Any result with `meta.update` → mention the new version once, 1–3 points from `meta.update.notes`,
and ask before updating.
