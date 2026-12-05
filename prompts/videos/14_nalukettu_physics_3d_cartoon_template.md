# Template 14: Traditional Architecture & Physics 3D Cartoon Short (Remotion + Three.js)

> **Reference Project:** `05_Project_Files/nalukettu_3d_reel`  
> **Skills Required:** `claude-animated-shorts`, `remotion-best-practices`, `remotion-render`, `earshot`  
> **Format:** 9:16 Vertical (`1080×1920`), 55–70s, Remotion + Three.js (`toon.ts`, `ink.ts`, `lensblur.ts`, `whipblur.ts`, `world.ts`)

## Copy-Paste Template Prompt

```text
Create a `@keralainframe` Architecture / Everyday-Science 3D Cartoon Explainer Short using the exact shader & Remotion pipeline of `05_Project_Files/nalukettu_3d_reel`.

### 1. Script-First Gate (MANDATORY — Locked 2026-12-03)
- Output ONLY the clean Kochi-slang Malayalam narration script + `ELEVENLABS_PROMPT.md` first.
- Wait for me to provide the generated Malayalam voiceover audio before writing Three.js / Remotion scene code.

### 2. Science / Architecture Subject
- **Traditional Design / Engineering Wonder:** [e.g., Nalukettu Natural AC / Aranmula Kannadi Metallurgy / Chundan Vallam Hydrodynamics / Stepwell Cooling]
- **Hook Question (0:00–0:03):** [e.g., "AC ഇല്ലാത്ത കാലത്ത് പഴയ വീടുകൾ എങ്ങനെയാ ഇത്രയും തണുത്തിരുന്നത്?"]
- **3 Visual Physics Demonstrations in 3D:**
  1. [e.g., Hot air rising out of the central Nadumuttam courtyard — glowing thermal arrows]
  2. [e.g., Cross-ventilation & cool air pulling through shaded verandas / Charupadi]
  3. [e.g., Laterite stone / clay tile thermal mass & rainwater harvesting]

### 3. Modular Three.js + Remotion Architecture
- Replicate the clean module split from `nalukettu_3d_reel/src/`:
  - `world.ts`, `cast.ts`, `story.ts`, `lights.ts`, `paint.ts`, `shade.ts`, `toon.ts`, `ink.ts`, `cardshade.ts`, `grade.ts`, `lensblur.ts`, `whipblur.ts`
  - `Captions.tsx` (Kalkandam Malayalam font, bottom safe zone respected), `Branding.tsx`, `CoverPoster.tsx` (1080×1920 cover PNG)
- Include `INSTAGRAM_CAPTION.md` with hooks and hashtags.
```
