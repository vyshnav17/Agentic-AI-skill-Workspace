# CLAUDE.md — `@keralainframe` Agentic AI Production Workspace

This workspace is configured for Claude Code and all other agentic AI coding tools.
**Primary universal instructions live in [`AGENTS.md`](AGENTS.md) — read it in full first.**

## Quick Boot Checklist for Claude Code
1. Read `AGENTS.md` and `brand/about_me/` (`who_i_am.md`, `how_you_work.md`, `voice.md`, `competitors.md`).
2. Read `brand/BRAND_DESIGN_SYSTEM.md` and `brand/style.md` before designing any frame, caption, cover, or carousel.
3. Load the relevant skill from `.agents/skills/<skill-name>/SKILL.md` (or `.claude/skills/<skill-name>/SKILL.md` after running `scripts/sync_skills.ps1` / `scripts/sync_skills.sh`).
4. For any new video, check [`prompts/videos/`](prompts/videos/) for the closest production template and [`prompts/forms/`](prompts/forms/) for structured intake forms.
5. Follow the **Script-First Rule** for 3D-code reels: output the clean Malayalam narration script first and wait for the creator's ElevenLabs voiceover before writing 3D scene code.
6. Never print, paste, or commit `tools/.env` or any API keys.
7. On Windows, run Python scripts with `python` (not `python3`).
