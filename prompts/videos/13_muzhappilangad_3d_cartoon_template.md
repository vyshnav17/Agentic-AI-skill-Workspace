# Template 13: 3D Animated Landmark / Travel Story Short (Remotion + Three.js)

> **Reference Project:** `05_Project_Files/muzhappilangad_3d_reel`  
> **Skills Required:** `claude-animated-shorts`, `style-clone-3d-short`, `remotion-best-practices`, `remotion-render`, `earshot`  
> **Format:** 9:16 Vertical (`1080×1920`), 50–70s, Remotion + Three.js 3D Cartoon World

## Copy-Paste Template Prompt

```text
Create a `@keralainframe` 3D Animated Travel/Landmark Story Short using the architecture of `05_Project_Files/muzhappilangad_3d_reel` and the `claude-animated-shorts` skill.

### 1. Script-First Gate (MANDATORY — Locked 2026-12-03)
- **STOP before writing any 3D/Remotion code!**
- First, write the clean Kochi-slang Malayalam narration (`SCRIPT.md` + `elevenlabs_narration.txt`) and wait for me to generate and drop `voice.wav` before building the 3D scenes.

### 2. Story & World Inputs
- **Landmark / Place:** [e.g., Muzhappilangad Beach / Mattancherry / Bekal Fort / Alappuzha Houseboat]
- **Core Mystery or Amazing Fact:** [INSERT HOOK]
- **3D World Environment:** [e.g., Golden coastal beach with palm silhouettes, parked car driving on wet packed sand, rolling Arabian Sea waves]
- **Bean-Head 2D Cartoon Cast:** [e.g., Curious traveler, local fisherman, amazed tourist]

### 3. Remotion + Three.js Spec
- Flat bean-head 2D characters with crisp ink outlines standing in a colorful painted 3D world (saturated sky, depth-of-field background, gliding Three.js cameras).
- Sync every shot cut and camera glide to word-level timestamps from `voice.wav`.
- Layer `Captions.tsx` (Kalkandam Malayalam Unicode font, `#FFB800` highlight, above `Y = 1630px` dead zone), `Branding.tsx` (`@keralainframe`), synthesized/earshot SFX + upbeat music bed, and a `CoverPoster.tsx` still export.
```
