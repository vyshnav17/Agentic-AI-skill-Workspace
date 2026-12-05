# Template 16: High-Energy 60fps Everyday-Physics / Street-Food 3D Cartoon Short

> **Reference Project:** `05_Project_Files/thattukada_fireball_3d_reel`  
> **Skills Required:** `claude-animated-shorts`, `remotion-best-practices`, `remotion-render`, `earshot`  
> **Format:** 9:16 Vertical (`1080×1920`), **60fps**, 50–65s, Remotion + Three.js with Dynamic Lighting & Particle FX

## Copy-Paste Template Prompt

```text
Create a high-energy **60fps** `@keralainframe` Everyday-Physics / Street-Culture 3D Cartoon Short modeled on `05_Project_Files/thattukada_fireball_3d_reel`.

### 1. Script-First Gate (MANDATORY — Locked 2026-12-03)
- Deliver the punchy Kochi-slang Malayalam narration script first and pause until I drop the ElevenLabs voiceover file.

### 2. Subject & Dynamic 3D Set
- **Everyday Kerala Phenomenon:** [e.g., Why Thattukada Tawa erupts into a Fireball / Why Meter Tea gets frothy / Why Pressure Cooker whistles / Why Banana Leaf changes food aroma]
- **Hook Visual (0:00–0:03):** [e.g., Explosive 60fps fireball flare on a night-time Kerala roadside Thattukada cart]
- **3D Visual FX Highlights:**
  - Dynamic warm/cool lighting (`lights.ts`), glowing embers/steam/fluid particles, dramatic camera whip-pans (`whipblur.ts`) and shallow depth of field (`lensblur.ts`).
  - Animated bean-head chef & astonished night-owl customer (`cast.ts`).
- **Science Reveal:** Zoom into microscopic/physics cutaway explaining the exact reaction in plain Malayalam.

### 3. Output & QA
- Render at `1080×1920` @ **60fps** via Remotion (`remotion-render`).
- Layer visceral `earshot` SFX (sizzle, whoosh, flame roar, pop) + rhythmic background track, Kalkandam Malayalam captions (`Captions.tsx`), `@keralainframe` branding (`Branding.tsx`), and `CoverPoster.tsx`.
```
