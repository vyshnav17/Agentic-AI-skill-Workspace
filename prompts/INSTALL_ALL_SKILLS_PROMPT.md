# Universal Prompt: Install All 47 Skills & `@keralainframe` Workspace

Copy and paste **either** the Full Agent Prompt (for Antigravity, Claude Code, Cursor, Codex, Windsurf, OpenCode, or Cline) **or** the Quick Selective Skill Installer Prompt below into any AI agentic coding app.

---

## Option 1: Copy-Paste Agent Prompt (Full Workspace + All 47 Skills)

```text
You are setting up my complete `@keralainframe` Agentic AI Skill & Video Production Workspace from:
https://github.com/vyshnav17/Agentic-AI-skill-Workspace

Execute the following steps carefully and verify each one before moving to the next:

1. CLONE OR UPDATE THE REPOSITORY
   - If not already inside this repo, clone `https://github.com/vyshnav17/Agentic-AI-skill-Workspace.git` into my target workspace folder and `cd` into it.

2. REGISTER ALL 47 SKILLS ACROSS EVERY AGENT TOOL
   - Confirm all 47 skill folders exist inside `.agents/skills/` (each containing a `SKILL.md`).
   - Run the skill sync script so Claude Code, Cursor, Antigravity, and Codex all see every skill:
     - Windows (PowerShell): `.\scripts\sync_skills.ps1`
     - macOS / Linux: `bash ./scripts/sync_skills.sh`
   - If I also want these skills available globally across all my projects, ask me before copying `.agents/skills/*` into my global user skills directory (`~/.agents/skills/`, `~/.claude/skills/`, or `~/.gemini/antigravity/skills/`).

3. INSTALL MALAYALAM FONT LIBRARY (KALKANDAM)
   - Clone `https://github.com/Dexters-Hub/kalkandam.git` into `03_Graphics_Assets/Fonts/kalkandam` if it does not already exist.
   - Verify `03_Graphics_Assets/Fonts/kalkandam/fonts/unicode/` contains Malayalam font families (`Manjari`, `Gayathri`, `Chilanka`, `Nupuram`, etc.).

4. INSTALL RUNTIME & CLI DEPENDENCIES
   - Verify `node` (v18+), `npm`, `python` (v3.10+), and `ffmpeg` are installed and on PATH.
   - Install Python packages: `pip install -r requirements.txt` (and `playwright` if running cover/carousel HTML generators).
   - Check if `hyperframes` CLI is installed (`npx hyperframes --version` or global install).
   - Check `tools/.env` — if missing, copy `tools/.env.example` to `tools/.env` and remind me to add my YouTube / ElevenLabs keys locally (NEVER print, paste, or commit `.env` files).

5. LOAD MY INSTAGRAM BRAND CONTEXT (`@keralainframe`)
   - Read `AGENTS.md`, `brand/about_me/who_i_am.md`, `brand/about_me/how_you_work.md`, `brand/about_me/voice.md`, `brand/about_me/competitors.md`, `brand/BRAND_DESIGN_SYSTEM.md`, and `brand/style.md`.

6. FINAL VERIFICATION REPORT
   - Confirm all 47 skills are discovered and readable.
   - Confirm the Kalkandam fonts, Python tools, Node/FFmpeg, and brand identity files are ready.
   - Reply with a concise readiness checklist and ask which video template from `prompts/videos/` or form from `prompts/forms/` I want to run first.
```

---

## Option 2: Copy-Paste Prompt to Import ONLY the 47 Skills into Another Project

```text
Import all 47 agentic video, research, scripting, animation, and sound-design skills from:
https://github.com/vyshnav17/Agentic-AI-skill-Workspace

Steps:
1. Sparse-checkout or clone `https://github.com/vyshnav17/Agentic-AI-skill-Workspace.git` into a temporary folder.
2. Copy all 47 skill directories from `.agents/skills/` into this project's `.agents/skills/` (and also `.claude/skills/` if using Claude Code, or `.cursor/skills/` if using Cursor).
3. Remove the temporary clone.
4. List all 47 installed skills grouped by category and confirm their `SKILL.md` files are valid and discoverable.
```

---

## Complete Inventory of All 47 Installed Skills

### 1. Brand, Strategy & Viral Research (11 skills)
1. `about-me` — Interview creator & maintain `brand/about_me/` context files
2. `bullseye` — 5-ring audience bullseye & weekly content mix (3-2-2)
3. `channel-analysis` — Deep channel audit comparing winners vs losers
4. `outlier-pulse` — Daily/weekly ranked competitor outlier feed
5. `breakout-detector` — Pinpoint the exact breakout video & reverse-engineer why
6. `viral-outliers` — Instagram Reels outlier research (700k+ views & 5x followers)
7. `viral-reel-finder` — Find 400k+ viral Instagram reels & draft hooks
8. `research` — Save YouTube links & thumbnails to Canva ideas table
9. `analyse` — Full timestamped research breakdown saved as a Canva doc
10. `study` — Batch-study reels/TikToks/YouTube videos for scripts, hooks & structure
11. `video-breakdown` — Deep frame-by-frame analysis of why a single video worked

### 2. Scripting, Hooks & Voice (4 skills)
12. `script` — Write/rewrite YouTube & Reel scripts in the creator's voice
13. `hook-machine` — Data-backed hook rubric (15–20 rules) & hook grading
14. `reel-script-writer` — Adapt viral reel structure into your own voice & language
15. `humanizer` — Remove AI-sounding tells without changing meaning

### 3. Motion Doctrine & HyperFrames Production (6 skills)
16. `motion-doctrine` — Master motion law (vector continuity, carrier elements, seam gate)
17. `cut-the-curve` — Velocity-matched seams, zoom-throughs, waterfall entries, nudge curves
18. `seam-craft` — Render-correctness & white-flash guard for scene-to-scene seams
19. `captions-overlay` — Drop / rail / embed caption overlay doctrine for HyperFrames
20. `oversized-cursor` — Pointer-led UI animation & click-ignited beats
21. `changelog-video` — Turn weekly changelog markdown into a branded square video

### 4. 3D, Cartoon, Map, OneTake & Reverse-Engineering (8 skills)
22. `claude-animated-shorts` — 2D bean-head cartoon characters in painted 3D worlds (Three.js + Remotion)
23. `style-clone-3d-short` — 30fps measurement & code-rendered 3D/2D short-form cloning workflow
24. `claude-animation-base` — Hand-painted 2D cartoon animation with `p5.brush`
25. `stick-figure-shorts` — Original SVG/React stick-figure story films in Remotion
26. `kaz-map-animation` — Vertical satellite map-explainer shorts with glowing paths & cutaways
27. `onetake` — Single-HTML continuous-shot product/launch motion videos with shutter motion blur
28. `lemo-opuscar` — Code-generated short films in artistic styles (Oil Painting, Watercolor, Ukiyo-e, Satellite Briefing, Exploded Teardown)
29. `rea-video` — Reverse-engineer how any reference video was made (footage type, layers, SFX, remake plan)

### 5. Remotion Engineering Suite (14 skills)
30. `remotion-best-practices` — Router for all Remotion skills
31. `remotion-create` — Scaffold a new Remotion project
32. `remotion-markup` — Content, animation & effects best practices
33. `remotion-captions` — Transcribing, displaying & animating captions
34. `remotion-maps` — Map animations inside Remotion
35. `remotion-elements` — Install reusable Remotion Elements components
36. `remotion-interactivity` — Structure markup for Remotion Studio editing
37. `remotion-multimedia` — Working with Mediabunny multimedia utilities
38. `remotion-render` — Export video, stills, or OpenTimelineIO timelines
39. `remotion-studio` — Preview and debug in Remotion Studio
40. `remotion-saas` — Build SaaS applications powered by Remotion
41. `remotion-docs` — Search Remotion documentation
42. `remotion-license` — Remotion licensing reference
43. `remotion-upgrade` — Upgrade Remotion packages safely

### 6. Audio, Foley & Sound Design (2 skills)
44. `earshot` — Synthesize SFX/foley/ambience & listen/audit video audio sync & loudness
45. `real-sound` — Build licensed real-recording soundtracks, cue lists, deterministic mixes & QA

### 7. Reels Editing & Cover Design (2 skills)
46. `reel-editor` — Edit raw talking-head video into a finished vertical reel
47. `reel-cover` — Generate Instagram Reel covers with cutouts, bold headlines & 3:4 profile-grid safety
