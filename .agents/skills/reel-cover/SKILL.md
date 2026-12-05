---
name: reel-cover
description: "Make Instagram Reel covers from your own video: picks a frame where your eyes are fully open, cuts you out, adds a bold headline with a highlighted word box, logo tiles and a bottom label, and renders 3 variants that stay safe in the profile-grid crop."
---

# Reel Cover

The "Claude just **MURDERED** LinkedIn" cover style: dark grid background with a soft accent glow, a big three-line headline with the key word in a coloured box, the person cut out under it, two tilted logo tiles beside the face, and a short mono label at the bottom.

> **Curious Jake edition.** Default accent = **#F2A51C** (Curious Jake marigold). Bottom label = **curiousjake.com** or **@curiousjake_**. Use tiles only for products the reel is really about (Claude, Instagram, YouTube). Headline matches the reel's first line.

## 0. Ask once, then go
Only for what's missing: the **video** (the reel itself), the **hook** (usually the reel's first line), and optionally the **accent colour** (default **`#F2A51C`**, Curious Jake marigold). Make 3 variants and recommend one.

## 1. Setup (one time)
```bash
S=<this skill folder>/scripts
bash $S/setup.sh          # face landmarks, cut-out models, fonts, browser. Work folder: ~/cover
```

## 2. Pick a frame with eyes fully open
Never pick from small thumbnails. People reject covers with half-closed eyes.
```bash
mkdir -p ~/cover/frames && cd ~/cover/frames
python3 $S/eyescan.py <video> 0 <seconds> 2        # every 2nd frame; use 3 for videos over 40 s
python3 $S/eyecheck.py <video> 12 0.22               # min eye openness 0.22; use 0.2 for narrow eyes or glasses
```
Read `eyecheck.jpg` and **look at the eye crops yourself**. The score is only a filter; with glasses, looking down can still score high. Reject a frame if the upper lid covers any of the iris, if they look down, blink, blur, or pull an awkward mid-word mouth. Prefer a calm, confident face looking into the lens. Then make a large close-up of your top 3–4 and choose.

## 3. Cut out
```bash
cd ~/cover && python3 $S/make_cut.py frames/e_<t>.png c1
```
Look at `c1_prev.jpg` (the cut-out on green). Check for: background objects next to the head (re-run with a smaller margin, e.g. `0.02`), see-through clothes, and halos. The shoulders are extended past the frame edges automatically so the person fills the cover width.

## 4. Write the variants
`~/cover/variants.json`, a list of 3:
```json
[{"name":"A","cut":"c1","l1":"Claude just","box":"KILLED","l3":"Social Media Agencies","l3s":120,
  "pill":"<span class=\"acc\">1</span>-PERSON <span class=\"acc\">TEAM</span>",
  "tiles":[{"kind":"agency-dead","side":"left","label":"FLATLINE","labelColor":"#FF4B45"},{"kind":"claude","side":"right","glow":true}]}]
```
- **Headline:** `l1` (small line), `box` (1–2 words, the punch, uppercase), `l3`. Lines auto-shrink to fit. Match the reel's first spoken line.
- **Tiles** (`side`: left/right): `claude`, `linkedin`, `linkedin-dead` (grey logo + red flatline), `instagram`, `instagram-up` (logo + rising line), `youtube`, `agency-dead`, `roster-empty`, or `text` (`"text":"…"`). Use logos only for products the reel is actually about. `glow: true` adds the accent border. `label` puts a small mono word under a tile.
- **Pill:** 2–4 mono words that add a reason to tap ("11 SKILLS . FREE", "I JUST TALK"). Wrap key words in `<span class="acc">`.
- Optional: `accent`, `scale` (default 0.46 for 4K phone video; the head should be about 700 px tall), `headTop` (default 728).
- Only real numbers on covers. If the reel says "almost a million" but the total is 612K, the cover says 612K.

## 5. Render and check
```bash
python3 $S/render.py variants.json     # cover_A.png … + covers_check.jpg
```
Look at `covers_check.jpg`. The red box is the 3:4 profile-grid crop: headline, face and label must sit inside it. The last headline line may overlap the top of the hair slightly, never the face. Zoom into the hair edge at full size before you deliver.

## 6. Deliver
Send the PNGs, recommend one in one sentence, and say which video timestamp you used and that the eyes were checked up close.

---
_**Curious Jake edition** — adapted from the free "reel-cover" skill for @curiousjake_ · curiousjake.com. Only the default accent, label and examples are customized. Real numbers only; logos only for products the reel is about._
