---
name: respaldo-github
description: "Private GitHub backup of the cartoon-shorts-kit skill, recipes and memory; run respaldar.ps1 after each short"
metadata:
  node_type: memory
  type: project
  originSessionId: 5053c817-d419-4ca2-811d-0c6ec2df199c
  modified: 2026-12-16T01:15:41.415Z
---

On 2026-12-15 the user asked for the improved skill to be backed up on GitHub because they feared losing it on the laptop. Private repo: https://github.com/Anditoxtrading/cartoon-shorts-kit-respaldo (local clone `C:\cartoon-kit\respaldo-github`). It holds `skill/` (copy of `~/.claude/skills/cartoon-shorts-kit`), `trabajo/` (text and code of the working copy, recetas + MEJORAS.md, shorts/*), `trabajo-out-dbg/` and `memoria/`. No videos, WAVs or textures.

**Why:** the skill in `.claude\skills` is not in OneDrive; it is the only copy of the improvements (v1.2+).
**How to apply:** after each delivered short, or after changing the skill, [[recetas-por-video]] or memory, run `respaldar.ps1` in the user's Terminal panel (run_in_terminal), not in Bash: GitHub sign-in (gh, keyring) is only visible from the user's real terminal; Bash's git credentials are an old expired token.
