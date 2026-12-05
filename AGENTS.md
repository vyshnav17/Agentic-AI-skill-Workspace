# `@keralainframe` — Agentic AI Video & Content Production Workspace

This file is the universal entry point for **all agentic AI coding apps** (Antigravity, Claude Code, Cursor, Codex, Windsurf, GitHub Copilot, OpenCode, etc.). Read this file and `brand/` before starting any script, video, cover, carousel, or research task.

---

## 1. Instagram Page & Brand Identity (`@keralainframe`)

- **Handle / Brand:** `@keralainframe` (DP wordmark at `03_Graphics_Assets/Logos/insta_dp.png` reads `keralainframes`)
- **Market & Language:** Kerala, India — **Malayalam-first** short-form vertical video creator (street-style **Kochi-slang Malayalam** with English business/tech/cinema terms kept in English: `Gross`, `Nett`, `Theatre Share`, `GST`, `OTT`, `Break-even`, `Budget`).
- **Core Content Pillars:**
  1. **Business & Unit-Economics Breakdowns:** Kerala food, Malayalam cinema box-office math, local industries (`Vakkachan TYPe` cutout-head stick character + `type 4` math cards).
  2. **3D Geo-Documentaries & Culture Stories:** Satellite relief flythroughs, telemetry HUDs, Kerala geography, history, and travel (`type 1`).
  3. **3D Cartoon Story Shorts:** 2D bean-head characters in painted 3D worlds rendered in Three.js + Remotion (`claude-animated-shorts`).
  4. **Pop-Culture / Cinema Track Records & Carousels:** Release calendars, director/actor career arcs, Instagram grid covers, and 10-slide travel carousels.
- **Visual Identity & Design Tokens (`brand/tokens.json` & `brand/BRAND_DESIGN_SYSTEM.md`):**
  - Canvas / Base: Deep Void Slate `#0B0E14` / Kerala Emerald-Dark `#041E16`
  - HUD Glass Surface: `#161922` / `rgba(15, 20, 25, 0.88)`
  - Primary Accent / Active Caption Glow: Electric Amber Gold `#FFB800` / `#F2A51C`
  - Secondary Accents: Hyper Cyan `#00E5FF` (water/rail), Alert Red `#FF3B30` (warnings/myths), Mint Green `#30D158` (savings/profit)
  - Typography: `Montserrat` Black (ALL CAPS) for Latin; `JetBrains Mono` for telemetry; **Kalkandam** local Malayalam fonts (`03_Graphics_Assets/Fonts/kalkandam/fonts/unicode/` — `Manjari`, `Gayathri`, `Noto Sans Malayalam`) for Malayalam.
- **Default Narrator Character:** Honey Bhasi (`03_Graphics_Assets/Characters/honey_bhasi_head.png`) / Vakkachan (`03_Graphics_Assets/Characters/vakkachan_head.png`) — static photo face on animated stick figure (head shake + hand gestures, no facial expressions).
- **Default Format & Safe Zones:** `1080×1920` (9:16 vertical), 45–60s Reels/Shorts. **Strict Dead Zone:** bottom 15% (`Y > 1630px`) must contain zero critical text or UI.
- **Voiceover:** ElevenLabs AI voiceover in Kochi-slang Malayalam (`-20 dBFS` dialogue master, `-24 dBFS` music bed with `-4.5 dB` sidechain ducking, crisp SFX).
- **Default CTA:** `"Follow / Save for part 2"` (no comment-keyword funnel unless asked).

### Always Read First
1. `brand/about_me/who_i_am.md`
2. `brand/about_me/how_you_work.md`
3. `brand/about_me/voice.md`
4. `brand/about_me/competitors.md`
5. `brand/BRAND_DESIGN_SYSTEM.md` and `brand/style.md`

---

## 2. Hard Production Rules (Non-Negotiables)

1. **Grill First:** Run decision-tree alignment questions (with recommendations) before drafting scripts or building visuals.
2. **Script-First Rule (3D-Code Master Prompt, locked 2026-12-03):** Whenever building a new 3D-code reel, output the clean Malayalam narration script first and wait for the creator to generate the Malayalam voiceover before building 3D scenes or code.
3. **Never Invent Facts or Numbers:** Never fabricate box-office deals, budgets, or claims; flag estimated ranges clearly.
4. **Creator's Voice:** Street-style Kochi-slang Malayalam (`മച്ചാനെ`, `സീൻ`, `കേട്ടോ`, `സംഭവം`, `കണക്ക് നോക്ക്`, `കിളി പോവും`). Never use formal textbook Malayalam (`നമസ്കാരം സുഹൃത്തുക്കളെ`) or generic AI hype.
5. **Secrets Safety:** API keys live ONLY in `tools/.env` (gitignored). Never print, paste, or commit secrets.
6. **Malayalam Fonts (locked 2026-11-29):** Always use the local Kalkandam font collection at `03_Graphics_Assets/Fonts/kalkandam/fonts/` (`unicode/` or `mlu/` for direct Unicode rendering).

---

## 3. Installed Skills Directory (`.agents/skills/` — 47 Skills)

All 47 production, research, animation, and audio skills live in `.agents/skills/<skill-name>/SKILL.md`.
- **Antigravity / Codex / OpenCode:** Auto-discovers `.agents/skills/`.
- **Claude Code:** Uses `.claude/skills/` — run `scripts/sync_skills.ps1` (Windows) or `scripts/sync_skills.sh` (macOS/Linux) to sync all 47 skills to `.claude/skills/` and `.cursor/skills/`.

| Domain | Skills |
|---|---|
| **Brand & Strategy** | `about-me`, `bullseye`, `channel-analysis`, `outlier-pulse`, `breakout-detector`, `viral-outliers`, `viral-reel-finder`, `research`, `analyse`, `study`, `video-breakdown` |
| **Scripting & Hooks** | `script`, `hook-machine`, `reel-script-writer`, `humanizer` |
| **Motion Doctrine & HyperFrames** | `motion-doctrine`, `cut-the-curve`, `seam-craft`, `captions-overlay`, `oversized-cursor`, `changelog-video` |
| **3D / Cartoon / Map / OneTake** | `claude-animated-shorts`, `style-clone-3d-short`, `claude-animation-base`, `stick-figure-shorts`, `kaz-map-animation`, `onetake`, `lemo-opuscar`, `rea-video` |
| **Remotion Suite (14 skills)** | `remotion-best-practices`, `remotion-create`, `remotion-markup`, `remotion-captions`, `remotion-maps`, `remotion-elements`, `remotion-interactivity`, `remotion-multimedia`, `remotion-render`, `remotion-studio`, `remotion-saas`, `remotion-docs`, `remotion-license`, `remotion-upgrade` |
| **Audio & Sound Design** | `earshot`, `real-sound` |
| **Reels & Covers** | `reel-editor`, `reel-cover` |

---

## 4. Prompt Library & Template Forms

- **Install All Skills Prompt:** [`prompts/INSTALL_ALL_SKILLS_PROMPT.md`](prompts/INSTALL_ALL_SKILLS_PROMPT.md)
- **Per-Video Template Prompts (18 projects):** [`prompts/videos/`](prompts/videos/)
- **Fill-in-the-Blank Template Forms:** [`prompts/forms/`](prompts/forms/)
- **Project Source Code:** `05_Project_Files/`
- **Python Utilities:** `tools/` (`yt.py`, `reel_fetch.py`, `thumbs.py`, `script_check.py`, `analyze_frames.py`, `analyze_audio_sfx.py`, `transcribe.py`)
