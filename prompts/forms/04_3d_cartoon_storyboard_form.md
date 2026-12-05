# Form 04: 3D Cartoon Story Short Storyboard Form (Remotion + Three.js)

Use with skills: `claude-animated-shorts`, `style-clone-3d-short`, `remotion-best-practices`.
**Reminder (Script-First Rule):** Agent outputs Malayalam script first and waits for ElevenLabs VO before writing 3D code.

```markdown
## 3D CARTOON STORYBOARD FORM

- **Project Slug:** `[e.g., aranmula_mirror_3d_reel]`
- **Topic / Mystery:** `[INSERT TOPIC]`
- **FPS & Duration:** `[ ] 30fps   [ ] 60fps` | `[55–70 seconds]`
- **Visual Style:** `[x] 2D bean-head characters with ink outlines in colorful painted 3D world`

### 3D World & Environment
- **Primary Setting:** `[e.g., Night-time Kerala roadside Thattukada / Ancient Gurukulam / Traditional Nalukettu]`
- **Lighting & Sky Mood:** `[e.g., Saturated sunset sky / Warm tungsten night lamp / Crisp tropical daylight]`
- **Hero 3D Props / Physics Effects:** `[e.g., Glowing thermal airflow arrows, fireball flare, clay roof tiles, waves]`

### Cast (2D Bean-Head Cards)
1. **Character 1:** `[Name / Role / Outfit / Prop]`
2. **Character 2:** `[Name / Role / Outfit / Prop]`
3. **Character 3 (optional):** `[Name / Role / Outfit / Prop]`

### Shot-by-Shot Beat Sheet (6–8 Shots)
| Shot | Time | Camera Move | Action / Visual Physics | SFX Cue |
|---|---|---|---|---|
| 01 | `0–5s` | `[Hook push-in]` | `[Visual shock]` | `[Whoosh + Impact]` |
| 02 | `5–15s` | `[Wide pan]` | `[Setup world]` | `[Ambience]` |
| 03 | `15–28s` | `[Orbit / Cutaway]` | `[Problem / Mystery]` | `[Tick / Foley]` |
| 04 | `28–42s` | `[Zoom-in]` | `[Science / Mechanism reveal]` | `[Pop / Glow]` |
| 05 | `42–55s` | `[Pull-back]` | `[Payoff / Climax]` | `[Riser + Hit]` |
| 06 | `55–62s` | `[Hero hold]` | `[Ending + @keralainframe CTA]` | `[Outro Sting]` |

### Deliverables
- `[x]` Step 1: Malayalam `SCRIPT.md` + `ELEVENLABS_PROMPT.md` (STOP & WAIT FOR VO)
- `[x]` Step 2: Modular Three.js + Remotion code (`world.ts`, `cast.ts`, `story.ts`, `Captions.tsx`, `CoverPoster.tsx`)
- `[x]` Step 3: Rendered MP4 + 9:16 Cover Poster + `INSTAGRAM_CAPTION.md`
```
