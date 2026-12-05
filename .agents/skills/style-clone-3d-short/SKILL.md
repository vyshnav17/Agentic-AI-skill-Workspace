---
name: style-clone-3d-short
description: End-to-end 30fps measurement and code-rendered 3D/2D short-form cloning workflow (from OtbLL6OBNE4 + @RicksClips3000). Use when cloning a reference channel's visual/editing style with real numbers, auditing rendered frames against references with specialized subagents, or producing a 3D-world + 2D-character short in Three.js/Remotion or HyperFrames.
---

# Style-Clone 3D Short Workflow

Clone any reference channel's visual, pacing, and script style using **30fps quantitative measurement** rather than subjective guessing, then build and audit the short in code.

## 1. Harvest & Measure at 30fps (Numbers Only)
Completion criterion: Every target metric below is saved to JSON for the reference batch (`N = 10–20` videos).

1. **Download & Transcribe:** Fetch the latest 10–20 videos via `yt-dlp` (`<=480p` mp4 + `info.json`) and transcribe locally with `faster-whisper` (`word_timestamps=True`) to get exact word count, WPM, sentence length, and hook timing.
2. **Extract 30fps Frames & Measure:** Run `ffmpeg -vf fps=30` and compute per-frame metrics:
   - **Cuts & Transitions:** Frame-to-frame pixel diff + HSV Bhattacharyya histogram diff to log exact cut frames (`frame / 30.0`), Average Shot Duration (ASD), cuts/10s, 1-frame hard cuts vs 3–5 frame dissolves/whip-blurs, and `%` of cuts within `±100ms` of an audio transient.
   - **Camera & Motion:** Active pixel `%` (`|ΔY| > 6` at 30fps), static hold `%`, smooth glide `%`, and fast whip `%`. Note: slow continuous push-ins (`< 2px/frame`) require optical flow or phase correlation; inspect `1fps` contact sheets + `9-frame` (`t-4..t+4`) 30fps cut strips visually.
   - **Lighting, Contrast & Color:** Mean luminance, StdDev contrast, `P5` shadow floor, `P95` highlight ceiling, deep shadow `%` (`Y < 45`), center-to-border vignette ratio, mean saturation, warmth (`R - B`), and 6-color quantized hex palette.

## 2. Engineer the Fact-Checked Script
Completion criterion: Every factual claim is verified and the script fits the measured WPM/duration window (`~58–65s`, `215–245` words at `~220 WPM`, or adapted to `brand/about_me/voice.md`).

1. Pick a **real-world curiosity/story** the reference channel has not covered; verify every date, number, and physical detail before writing.
2. Structure in **4 tight beats** with zero greeting/outro:
   - **Beat 1 (`0:00–0:03`):** Paradoxical micro-action hook (1 concrete sentence, 7–13 words).
   - **Beat 2 (`0:03–0:35`):** Stakes + rival/authority ridicule + 1–2 short in-scene dialogue lines.
   - **Beat 3 (`0:35–0:55`):** Pivot (*"You see..."* / Kochi-slang equivalent) + 1-sentence everyday visual analogy.
   - **Beat 4 (`0:55–1:03`):** Cold visceral payoff on the moment of consequence (zero CTA unless creator specifies).

## 3. Build in Code (Three.js + Remotion / HyperFrames)
Completion criterion: All scenes render cleanly as 30fps stills with zero camera-in-wall or clipping artifacts.

- **Characters:** 2D ink-outlined cards/billboards (`~3.5` heads tall, thin stick limbs, rounded bean heads, 10+ facial expressions) grounded by real 3D cast shadows.
- **World & Ink Lines:** Stylized 3D geometry with black edge-detection ink lines. Apply depth-of-field blur **before or masked from** ink outlines so blur does not erase linework.
- **Lighting & Color:** Never use pure `#000000` shadows; pair warm key light with cool violet/indigo/cobalt shadows (`~15%` deep shadow, `~1.20x` vignette). Shift the lighting palette at Beat 3 (e.g., daylight → night/fog + volumetric shafts).
- **Camera & Transitions:** Keep `90%+` of frames in subtle motion (slow push-ins, ~23-frame eased glides); use 3–5 frame (`100–167ms`) micro-dissolves or directional blur whips between beats, plus 1-frame state/lighting flips for shock beats.
- **For `@keralainframe`:** Use `1080×1920` (9:16), respect bottom 15% safe zone (`Y > 1630px`), use **Kalkandam** fonts (`03_Graphics_Assets/Fonts/kalkandam/fonts/`) for Malayalam text, and follow `brand/about_me/voice.md`.

## 4. Multi-Agent Frame Audit & File-Split Rebuild
Completion criterion: Side-by-side still frames pass numeric parity checks against the reference targets before full MP4 render.

1. **Pre-Render Still Gate:** Render 1 frame per shot (`01.png .. NN.png`) and inspect with `read_file` to catch blocked cameras, wrong colors, or clipped geometry.
2. **Specialized Audit Subagents:** Spawn parallel read-only audit passes comparing rendered stills vs reference stills on **numbers**: (1) Color/Shadow Floor, (2) Ink Line Coverage, (3) Lighting/Vignette, (4) Textures, (5) Character Proportions, (6) Depth/Framing, (7) Motion/Camera, (8) Audio Sync (`earshot`).
3. **File-Split Ownership:** When rebuilding/fixing in parallel, assign **strictly disjoint files** (e.g., `camera.ts`, `world.ts`, `characters.ts`, `postprocess.ts`) per agent so edits never collide.

## 5. Fast Render, Upscale & Audio Mix
- Render draft/preview at reduced scale (e.g. `540×960` or `720×1280`) and upscale if needed for iteration speed, then export final `1080×1920` 30fps MP4.
- Layer voiceover + room-matched SFX (`earshot` / `real-sound`) so `~60%` of cuts/beats hit an audio transient.
