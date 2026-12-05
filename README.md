# `@keralainframe` — Agentic AI Skill & Video Production Workspace

> **One unified repository where every agentic AI coding app (Antigravity, Claude Code, Cursor, Codex, Windsurf, GitHub Copilot) instantly sees all 47 production skills, full `@keralainframe` Instagram brand identity, 18 per-video template prompts, and 8 fill-in-the-blank production forms.**

---

## Why This Workspace Exists

This repository turns short-form video creation for **`@keralainframe`** into a repeatable, code-driven AI production studio. Clone it into **any** AI agentic coding environment and the agent automatically knows:

- **Who you are** (`@keralainframe`, Kerala-first Malayalam short-form creator)
- **How you sound** (street-style Kochi-slang Malayalam + English business/cinema terms — never textbook Malayalam)
- **How your videos look** (calibrated Design System v2.0, `#041E16`/`#0B0E14` dark palette, `#FFB800` amber active-word glow, `Y > 1630px` safe zone, local Kalkandam Malayalam fonts)
- **How to build every format** (47 installed skills covering HyperFrames, Remotion, Three.js 3D worlds, GIS/satellite map flythroughs, sound design, viral research, scripting, and Instagram covers/carousels)

---

## Universal AI Agentic App Compatibility

Every major AI coding tool discovers this workspace automatically out of the box:

| AI Coding App | Instruction File Auto-Loaded | Skills Discovery Path |
|---|---|---|
| **Antigravity / Gemini** | [`GEMINI.md`](GEMINI.md) + [`AGENTS.md`](AGENTS.md) | `.agents/skills/` (all 47 skills) |
| **Claude Code** | [`CLAUDE.md`](CLAUDE.md) + [`AGENTS.md`](AGENTS.md) | `.claude/skills/` (run sync script below) |
| **Cursor** | [`.cursorrules`](.cursorrules) + [`AGENTS.md`](AGENTS.md) | `.cursor/skills/` (run sync script below) |
| **OpenAI Codex / OpenCode** | [`AGENTS.md`](AGENTS.md) | `.agents/skills/` (all 47 skills) |
| **GitHub Copilot / VS Code** | [`.github/copilot-instructions.md`](.github/copilot-instructions.md) | `.agents/skills/` |

---

## Quick Start (One-Prompt Setup)

Want an AI agent to clone, sync all 47 skills, install fonts & dependencies, and verify the workspace automatically?

👉 **Copy-paste the universal installer prompt here:** [`prompts/INSTALL_ALL_SKILLS_PROMPT.md`](prompts/INSTALL_ALL_SKILLS_PROMPT.md)

### Manual CLI Setup

```bash
# 1. Clone this workspace
git clone https://github.com/vyshnav17/Agentic-AI-skill-Workspace.git
cd Agentic-AI-skill-Workspace

# 2. Sync all 47 skills to .claude/skills/ and .cursor/skills/
# Windows (PowerShell):
.\scripts\sync_skills.ps1
# macOS / Linux:
bash ./scripts/sync_skills.sh

# 3. Clone the Kalkandam Malayalam font library (707 fonts, 232 families)
git clone https://github.com/Dexters-Hub/kalkandam.git 03_Graphics_Assets/Fonts/kalkandam

# 4. Install Python utilities
pip install -r requirements.txt

# 5. Add your local API keys (gitignored — NEVER commit tools/.env)
cp tools/.env.example tools/.env
```

---

## Instagram Page Identity (`@keralainframe`)

All brand context files live in [`brand/`](brand/) and are read automatically by every agent:

| File | What It Defines |
|---|---|
| [`brand/about_me/who_i_am.md`](brand/about_me/who_i_am.md) | Handle (`@keralainframe`), Kerala emerald-dark + amber identity, content pillars, audience, default CTA |
| [`brand/about_me/voice.md`](brand/about_me/voice.md) | Street-style Kochi-slang Malayalam, allowed English terms, banned formal/AI phrases |
| [`brand/about_me/how_you_work.md`](brand/about_me/how_you_work.md) | Grill-first workflow, **Script-First Rule** for 3D-code reels, narrator heads (`honey_bhasi_head.png`), non-negotiables |
| [`brand/about_me/competitors.md`](brand/about_me/competitors.md) | Benchmark creators across `type 1` (Geo-Doc), `type 2` (Talking Head), `type 3` (3D Story), `type 4` (Unit Economics), `Vakkachan TYPe` |
| [`brand/BRAND_DESIGN_SYSTEM.md`](brand/BRAND_DESIGN_SYSTEM.md) | Full color tokens, typography hierarchy, safe zones (`Y > 1630px` dead zone), camera dynamics & audio mix specs |
| [`brand/style.md`](brand/style.md) | Fast operational editing cheat sheet |
| [`brand/tokens.json`](brand/tokens.json) | Machine-readable design tokens |

### Core Visual & Audio Specs
- **Format:** `1080×1920` (9:16 vertical), 45–90s Reels/Shorts; `1080×1350` (4:5) Carousels
- **Safe Zone:** Top 10% headers, Middle canvas, `Y: 1440–1580px` single-line kinetic captions, **Bottom 15% (`Y > 1630px`) STRICT DEAD ZONE**
- **Palette:** `#0B0E14` / `#041E16` Base • `#161922` HUD Glass • `#FFB800` Electric Amber • `#00E5FF` Hyper Cyan • `#FF3B30` Alert Red • `#30D158` Mint Green
- **Malayalam Fonts:** Local **Kalkandam** Unicode fonts (`Manjari-Bold`, `Gayathri-Bold`, `NotoSansMalayalam-ExtraBold`)
- **Audio Mix:** Dialogue `-20 dBFS` (`-1.5 dBTP` limiter) • Music Bed `-24 dBFS` with `-4.5 dB` sidechain ducking • Earshot / real-recording SFX

---

## Per-Video Template Prompts (18 Projects)

Every video, documentary, 3D cartoon short, cover batch, and carousel created in this workspace has a dedicated, reusable template prompt in [`prompts/videos/`](prompts/videos/README.md):

| # | Video Template Prompt | Source Project | Category / Stack |
|---|---|---|---|
| 01 | [Amal Neerad Track Record](prompts/videos/01_amal_neerad_track_record_template.md) | `amal_neerad_track_record_reel` | Director Scorecard (HyperFrames + Stick Rig) |
| 02 | [Khalifa Box-Office Breakdown](prompts/videos/02_khalifa_boxoffice_template.md) | `khalifa_boxoffice_reel` | Box-Office Math vs Hype (HyperFrames) |
| 03 | [Patriot Box-Office & OTT Math](prompts/videos/03_patriot_boxoffice_template.md) | `patriot_boxoffice_reel` | 9-Scene Big-Budget P&L Funnel (HyperFrames) |
| 04 | [Thattukada Business Economics](prompts/videos/04_thattukada_business_template.md) | `thattukada_business_reel` | Local Business Unit Economics (HyperFrames) |
| 05 | [Unni Mukundan Pan-India Arc](prompts/videos/05_unni_mukundan_pan_india_template.md) | `unni_mukundan_pan_india_reel` | Career Comeback Arc (HyperFrames + Stick Rig) |
| 06 | [Bigg Boss Documentary](prompts/videos/06_bigg_boss_documentary_template.md) | `bigg_boss_reel` | Pop-Culture Origin & Psychology (HyperFrames) |
| 07 | [December 2026 Movies Calendar](prompts/videos/07_december_2026_movies_calendar_template.md) | `december_2026_movies_reel` | Monthly Release Calendar & Clash (HyperFrames) |
| 08 | [Kerala Sadya Regional Map](prompts/videos/08_kerala_sadya_regional_map_template.md) | `kerala_sadya_reel` | Regional Food Evolution Map (HyperFrames) |
| 09 | [Mahe 2-Min Border Geo-Reel](prompts/videos/09_mahe_border_geo_template.md) | `mahe_border_reel` | Border Anomaly & Corridor HUD (HyperFrames) |
| 10 | [Malakkappara 3D Relief Flythrough](prompts/videos/10_malakkappara_3d_terrain_template.md) | `malakkappara_3d_reel` | 3D DEM Terrain Flythrough (HyperFrames + Three.js) |
| 11 | [Muzhappilangad One-Shot Reel](prompts/videos/11_muzhappilangad_hf_oneshot_template.md) | `muzhappilangad_hf_reel` | One-Shot Coastal Landmark (HyperFrames) |
| 12 | [Theyyam GIS Documentary](prompts/videos/12_theyyam_gis_documentary_template.md) | `theyyam_doc` | Cultural Heritage GIS Engine (HTML/JS + SRT) |
| 13 | [Muzhappilangad 3D Cartoon](prompts/videos/13_muzhappilangad_3d_cartoon_template.md) | `muzhappilangad_3d_reel` | 3D Cartoon Travel Short (Remotion + Three.js) |
| 14 | [Nalukettu Physics 3D Cartoon](prompts/videos/14_nalukettu_physics_3d_cartoon_template.md) | `nalukettu_3d_reel` | Architecture Physics 3D Short (Remotion + Three.js) |
| 15 | [Sushruta Ant Sutures 3D Cartoon](prompts/videos/15_sushruta_ant_sutures_3d_cartoon_template.md) | `sushruta_ants_3d_reel` | Ancient Science 3D Short (Remotion + Three.js) |
| 16 | [Thattukada Fireball 60fps 3D](prompts/videos/16_thattukada_fireball_3d_cartoon_template.md) | `thattukada_fireball_3d_reel` | 60fps Street-Food Physics 3D Short (Remotion) |
| 17 | [IG 3-Card Cover Batch Generator](prompts/videos/17_ig_covers_batch_generator_template.md) | `ig_covers_batch` | 33-Cover Batch Renderer (HTML + Playwright) |
| 18 | [Trivandrum One-Day Carousel](prompts/videos/18_trivandrum_one_day_carousel_template.md) | `tvm_one_day_carousel` | 10-Slide Travel Carousel (HTML + Playwright) |

---

## Fill-in-the-Blank Production Forms (8 Forms)

Drop any completed form from [`prompts/forms/`](prompts/forms/README.md) into your AI agent to kick off production with zero ambiguity:

1. [`01_new_reel_production_brief_form.md`](prompts/forms/01_new_reel_production_brief_form.md) — Universal New Reel Brief
2. [`02_script_and_hook_builder_form.md`](prompts/forms/02_script_and_hook_builder_form.md) — Kochi-Slang Malayalam Script & Hook Builder
3. [`03_boxoffice_unit_economics_data_form.md`](prompts/forms/03_boxoffice_unit_economics_data_form.md) — Verified Box-Office & Business Data Sheet
4. [`04_3d_cartoon_storyboard_form.md`](prompts/forms/04_3d_cartoon_storyboard_form.md) — 3D Cartoon Storyboard (Script-First)
5. [`05_geo_documentary_route_telemetry_form.md`](prompts/forms/05_geo_documentary_route_telemetry_form.md) — Geo-Documentary Route & HUD Telemetry
6. [`06_instagram_cover_and_carousel_form.md`](prompts/forms/06_instagram_cover_and_carousel_form.md) — Reel Cover (3:4 Safe) & 10-Slide Carousel Brief
7. [`07_elevenlabs_voiceover_and_sfx_cue_form.md`](prompts/forms/07_elevenlabs_voiceover_and_sfx_cue_form.md) — ElevenLabs VO & Earshot SFX Cue Sheet
8. [`08_pre_publish_qa_and_caption_form.md`](prompts/forms/08_pre_publish_qa_and_caption_form.md) — Pre-Publish QA & Instagram Caption Generator

---

## All 47 Installed Agentic Skills (`.agents/skills/`)

| Category | Count | Skills |
|---|---|---|
| **Brand, Strategy & Viral Research** | 11 | `about-me`, `bullseye`, `channel-analysis`, `outlier-pulse`, `breakout-detector`, `viral-outliers`, `viral-reel-finder`, `research`, `analyse`, `study`, `video-breakdown` |
| **Scripting, Hooks & Voice** | 4 | `script`, `hook-machine`, `reel-script-writer`, `humanizer` |
| **Motion Doctrine & HyperFrames** | 6 | `motion-doctrine`, `cut-the-curve`, `seam-craft`, `captions-overlay`, `oversized-cursor`, `changelog-video` |
| **3D, Cartoon, Map & OneTake** | 8 | `claude-animated-shorts`, `style-clone-3d-short`, `claude-animation-base`, `stick-figure-shorts`, `kaz-map-animation`, `onetake`, `lemo-opuscar`, `rea-video` |
| **Remotion Engineering Suite** | 14 | `remotion-best-practices`, `remotion-create`, `remotion-markup`, `remotion-captions`, `remotion-maps`, `remotion-elements`, `remotion-interactivity`, `remotion-multimedia`, `remotion-render`, `remotion-studio`, `remotion-saas`, `remotion-docs`, `remotion-license`, `remotion-upgrade` |
| **Audio, Foley & Sound Design** | 2 | `earshot`, `real-sound` |
| **Reels Editing & Covers** | 2 | `reel-editor`, `reel-cover` |

Full skill descriptions and copy-paste installation prompts are in [`prompts/INSTALL_ALL_SKILLS_PROMPT.md`](prompts/INSTALL_ALL_SKILLS_PROMPT.md).

---

## Repository Structure

```text
Agentic-AI-skill-Workspace/
├── AGENTS.md                        # Universal AI agent entry point
├── CLAUDE.md                        # Claude Code instructions
├── GEMINI.md                        # Antigravity / Gemini instructions
├── .cursorrules                     # Cursor IDE instructions
├── .github/copilot-instructions.md  # GitHub Copilot instructions
├── .agents/skills/                  # All 47 agentic skills (source of truth)
├── brand/                           # @keralainframe identity, voice, design system & tokens
│   ├── about_me/                    # who_i_am.md, voice.md, how_you_work.md, competitors.md
│   ├── BRAND_DESIGN_SYSTEM.md
│   ├── style.md
│   └── tokens.json
├── prompts/
│   ├── INSTALL_ALL_SKILLS_PROMPT.md # Copy-paste prompt to install all 47 skills
│   ├── videos/                      # 18 per-video reusable template prompts
│   └── forms/                       # 8 fill-in-the-blank production forms
├── 03_Graphics_Assets/
│   ├── Characters/                  # honey_bhasi_head.png, vakkachan_head.png
│   └── Logos/                       # insta_dp.png (@keralainframe)
├── 05_Project_Files/                # Source code for all 18 video/cover/carousel projects
├── scripts/                         # sync_skills.ps1, sync_skills.sh, transcribe.py, getreel.sh
├── tools/                           # Python CLI tools (yt.py, reel_fetch.py, script_check.py, etc.)
└── requirements.txt                 # Python dependencies
```

---

## Git Hygiene & What Is Excluded

To keep the repository fast, clean, and safe to clone:
- **Secrets protected:** `tools/.env` and all `.env` files are strictly gitignored. Never commit API keys.
- **Heavy media & build caches excluded:** Rendered `.mp4`/`.wav`/`.mp3` exports (`04_Exports/`, `02_Audio/`, `01_Footage/`, `Reference Reels/`, `research/`), `node_modules/`, `.hyperframes/` render caches, `frames_cache/`, `remotion-tmp/`, and the 108 MB Kalkandam font clone (re-cloned via one command in Quick Start) are excluded via `.gitignore`.
- **All source code, scripts, HTML/TSX compositions, brand docs, prompts, forms, tools, and all 47 skills are tracked cleanly in Git.**
