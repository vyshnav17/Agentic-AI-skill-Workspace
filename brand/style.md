# Style & Editing Cheat Sheet

> Fast operational guide for cutting videos in the reference style (`explain.the.planet` + `suvith.talks`).

---

## 1. Golden Rules
1. **Never Stop Moving**: Keep camera flight active for >75% of the reel. Use 3D relief flythroughs instead of static slides.
2. **Hook Fast (0-8s)**: 1 cut every ~1s in the first 8 seconds or a high-contrast thesis statement with instant camera plunge.
3. **Telemetric HUD**: Place a live odometer, fuel meter, elevation gauge, or date tracker in a frosted pill HUD in the top third.
4. **Clean Safe Zones**: Strictly preserve the bottom 15% (Y > 1630px) as a dead zone for platform UI.
5. **High-Contrast Typography**: Montserrat ExtraBold / Inter Black in ALL CAPS for Latin. For Malayalam, use the local **Kalkandam** font library (`03_Graphics_Assets/Fonts/kalkandam/fonts/` — e.g. `unicode/` like Manjari/Gayathri Bold, `mlu/`, or `web/*.woff2`; locked 2026-11-29).
6. **Active Word Glow**: Highlight current spoken word in `#FFB800` (Electric Amber).
7. **Visceral Audio Hits**: Layer a sub-bass thud (80Hz) on chapter cards, an air whoosh on camera tilts, and tick SFX on odometer rolls.

---

## 2. Quick Palette Lookup
- **Canvas / Night Earth**: `#0B0E14`
- **HUD Glass Surface**: `#161922` / `rgba(15, 20, 25, 0.88)`
- **Primary Route / Active Glow**: `#FFB800` (Amber Gold)
- **Train Track / Water Route**: `#00E5FF` (Hyper Cyan)
- **Warning / Ban Banner**: `#FF3B30` (Alert Coral Red)
- **Savings / Toll Tip**: `#30D158` (Mint Green)
- **Headline & Card Border**: `#FFFFFF` (Pure White)
- **Secondary Units / Timestamps**: `#B0B7C3`

---

## 3. Motion & Animation Tokens
- **Camera Plunge**: 0° to 55° perspective dive over 1.2s (`cubic-bezier(0.25, 1, 0.5, 1)`).
- **POI Card Pop**: `scale(0.85)` -> `scale(1.06)` -> `scale(1.0)` with `rotate(-2deg)`.
- **Checkpoint Punch-In**: 1.15x scale zoom-in over 0.7s at landmark coordinates.

---

## 4. Audio Specs
- **Voiceover**: `-20 dBFS` integrated, `-1.5 dBTP` peak limiter.
- **Music Bed**: `-24 dBFS` with `-4.5dB` sidechain ducking.
- **SFX**: Sub-boom, fast whoosh, UI tick, polaroid snap.
