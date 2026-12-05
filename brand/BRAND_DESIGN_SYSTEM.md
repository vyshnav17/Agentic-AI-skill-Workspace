# Brand Design System: Cinematic Geo-Documentary & Kinetic Short-Form

> **Version**: 2.0.0 (Reverse-Engineered & Calibrated from Reference Reels)  
> **Target Format**: 9:16 Vertical Video (1080 × 1920)  
> **Core Identity**: Cinematic Cartography, High-Density Storytelling & Telemetry HUD  
> **Reference Benchmarks**: `explain.the.planet` & `suvith.talks`  
> **Pipeline**: Code-Driven Hybrid (Remotion / HyperFrames / OneTake + NLE)

---

## 1. Brand Essence & Visual Philosophy

The brand merges **satellite cartography and micro-documentary investigation** with **high-velocity short-form retention**. It trades generic talking-head jump cuts for **continuous 3D camera travel (79%–86% continuous motion)**, **tactile HUD telemetry (odometers, fuel trackers, elevation counters)**, **high-contrast typography**, and **visceral sub-bass sound design**.

- **Atmosphere**: Deep Void Slate, 3D Relief Terrain, High-Luminance Amber/Gold Glow.
- **Pacing Rhythm**: Variable Velocity. Rapid hook montage (0.8s–1.0s cuts during 0–8s), followed by continuous spatial camera glides with a new micro-stimulus every 1.8s–2.2s.
- **Safe Zones (1080 × 1920)**:
  - Top 10% (Y: 0–190px): Clean header titles and status labels.
  - Middle Zone (Y: 270–1400px): Main 3D map canvas, flythroughs, HUD pills, and photo cards.
  - Subtitle Zone (Y: 1440–1580px): Single-line kinetic captions with active-word highlight.
  - Bottom 15% (Y > 1630px): **STRICT DEAD ZONE** — zero critical text or UI (reserved for platform icons and user interaction).

---

## 2. Color Palette & Calibrated Design Tokens

| Token Name | Hex Code | RGB | Usage |
| :--- | :--- | :--- | :--- |
| **`color-bg-base`** | `#0B0E14` | `rgb(11, 14, 20)` | Space void, deep ocean trough, letterbox base |
| **`color-bg-surface`** | `#161922` | `rgb(22, 25, 34)` | Frosted HUD panels, telemetry pills, card backdrop |
| **`color-accent-amber`** | `#FFB800` | `rgb(255, 184, 0)` | Primary GPS route line, active words, milestone badges |
| **`color-accent-cyan`** | `#00E5FF` | `rgb(0, 229, 255)` | Train lines, Vande Bharat tracks, water callouts |
| **`color-alert-red`** | `#FF3B30` | `rgb(255, 59, 48)` | Monsoon travel bans, danger markers, mystery question tags |
| **`color-value-green`** | `#30D158` | `rgb(48, 209, 88)` | Fuel savings, rate comparisons, toll exemptions |
| **`color-text-primary`** | `#FFFFFF` | `rgb(255, 255, 255)` | Main headlines, body subtitles, card borders |
| **`color-text-muted`** | `#B0B7C3` | `rgb(176, 183, 195)` | Measurement units (KM, LTR), timestamps, secondary stats |
| **`color-hud-border`** | `rgba(255, 255, 255, 0.16)` | - | Subtle frosted glass border for HUD components |

---

## 3. Typography Hierarchy & Rules

### Font Families
1. **Latin Display & Headings**:
   - `Montserrat` (Black 900) or `Inter` (Black)
   - Casing: Strict **ALL CAPS**
   - Letter-Spacing: `0.08em` (+2px)
2. **Regional Malayalam Display & Captions** *(Locked 2026-11-29)*:
   - **Primary Source**: Local **Kalkandam** collection at `03_Graphics_Assets/Fonts/kalkandam/fonts/` (from `https://github.com/Dexters-Hub/kalkandam`, 707 fonts across 232 families; catalog in `data/fonts.json`, web `.woff2` builds in `fonts/web/`).
   - **Unicode / Web / Code-Driven Video (Remotion, HyperFrames, OneTake)**: Prefer `fonts/unicode/<Family>/` (44 families: `Manjari`, `Gayathri`, `Chilanka`, `Nupuram`, `Malini`, `TN Joy`, `Sundar`, etc.) and `fonts/mlu/` (39 Unicode DTP families) so standard Unicode Malayalam text renders directly.
   - **Legacy Display / Poster / NLE**: `fonts/fml-fonts/`, `fonts/ml-tt/`, `fonts/ml-kv/` (if used in HTML/code, convert Unicode text to the matching legacy encoding using Kalkandam's converter in `js/`).
   - **Default Stack**: `Manjari` (Bold) / `Gayathri` (Bold) / `Noto Sans Malayalam` (ExtraBold), or any curated Kalkandam family matching the video's tone.
   - Weight: 700 to 900 heavy weight for high readability against satellite imagery.
3. **Telemetry & Telemetry Meters**:
   - `JetBrains Mono` (Bold) or `Inter` with `font-variant-numeric: tabular-nums`

### Component Styles

```css
/* Top Main Header Banner */
.header-banner {
  font-family: 'Montserrat', sans-serif;
  font-weight: 900;
  font-size: 52px;
  line-height: 1.1;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #FFFFFF;
  text-shadow: 0 4px 18px rgba(0, 0, 0, 0.85);
}

/* Header Highlight Word */
.header-banner .highlight {
  color: #FFB800;
  text-shadow: 0 0 24px rgba(255, 184, 0, 0.45);
}

/* Frosted Telemetry HUD Pill */
.hud-telemetry {
  background: rgba(15, 20, 25, 0.88);
  border: 1.5px solid rgba(255, 255, 255, 0.16);
  border-radius: 12px;
  backdrop-filter: blur(14px);
  padding: 12px 20px;
  font-family: 'Inter', sans-serif;
  font-variant-numeric: tabular-nums;
  color: #FFFFFF;
}

/* Kinetic Spoken Caption */
.caption-line {
  font-family: 'Manjari', 'Montserrat', sans-serif;
  font-weight: 800;
  font-size: 40px;
  color: #FFFFFF;
  text-shadow: 0 3px 12px rgba(0, 0, 0, 0.9);
}

.caption-line .active-word {
  color: #FFB800;
  transform: scale(1.08);
  display: inline-block;
  transition: transform 0.1s ease-out;
}

/* POI Polaroid / Archival Photo Card */
.poi-card {
  border: 2.5px solid #FFFFFF;
  border-radius: 6px;
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.65);
  background: #0B0E14;
  overflow: hidden;
}
```

---

## 4. Camera Motion & Zoom Dynamics

1. **Continuous Gliding Flight**:
   - Camera motion is active across **80%+ of the film**.
   - Path-Follow Camera: Anchor point leads the animated vehicle dot by **15% forward in the frame**.
2. **The 3D Elevation Dive**:
   - Starts at orbital top-down (0° tilt), plunges into mountain passes tilting to 55° perspective.
   - Easing: Mirrored Power3 / Cubic Bezier: `cubic-bezier(0.25, 1, 0.5, 1)`.
3. **POI Arrival Punch-In**:
   - Quick deceleration and 1.15x–1.20x punch-in over 0.7s at key milestones (Chenab bridge, tea plantations, temples).
4. **Card Entrance Motion**:
   - Spring physics overshoot: `scale: 0.85 -> 1.06 -> 1.0` over 350ms, with organic tilt (`rotate: -2.5deg`).

---

## 5. Sound Design & Audio Architecture

1. **Dialogue Master**:
   - Target loudness: `-20.0 dBFS (±1.0 dBFS)`.
   - Compression: 2.5:1 ratio, 15ms attack, 100ms release, transparent limiter at -1.5 dBTP.
2. **Music Bed & Ducking**:
   - Low-frequency cinematic pulse/drone set at `-24.0 dBFS`.
   - Sidechain ducking: -4.5dB attenuation under dialogue, blooming up during transitions.
3. **SFX Cue System (Earshot Integration)**:
   - `sub_bass_impact`: 80Hz resonant impact for chapter title cards.
   - `flythrough_air_whoosh`: Sweeping stereo air whoosh on camera angle dives.
   - `odometer_tick`: Clean high-frequency micro-click on distance/cost increments.
   - `photo_card_drop`: Organic paper/card snap when landmark photos hit the canvas.
