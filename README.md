# Claude skills

My own Claude Code skills, one folder per skill under `skills/`.

| Skill | What it does |
|---|---|
| [healthcare-platform-design](skills/healthcare-platform-design/SKILL.md) | Art-directed, accessible healthcare websites and portals: hospitals, clinics, booking, telemedicine, pharmacy |

## Install a skill

For every project on a computer (personal skills folder):

```powershell
git clone https://github.com/<you>/claude-skills $env:TEMP\claude-skills
Copy-Item -Recurse $env:TEMP\claude-skills\skills\healthcare-platform-design $HOME\.claude\skills\
```

For one project only (shared with everyone who works on it), copy the folder into that project's `.claude/skills/` instead.

Restart Claude Code, then type `/healthcare-platform-design` or just ask for a healthcare site.

## Add a new skill

Put it in `skills/<name>/` with a `SKILL.md` whose front matter has `name` and `description`, add a row above, commit and push.
