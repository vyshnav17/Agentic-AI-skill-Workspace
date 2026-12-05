# Template 10: 3D Relief Terrain Road-Trip Flythrough (Three.js + HyperFrames)

> **Reference Project:** `05_Project_Files/malakkappara_3d_reel`  
> **Skills Required:** `kaz-map-animation`, `motion-doctrine`, `captions-overlay`, `earshot`, `script`  
> **Format:** 9:16 Vertical (`1080×1920`), 60–90s, HyperFrames + Three.js 3D DEM Relief Terrain

## Copy-Paste Template Prompt

```text
Create a `@keralainframe` 3D Relief Terrain Flythrough Reel modeled on `05_Project_Files/malakkappara_3d_reel`.

### 1. Route & Elevation Data
- **Route Name:** [e.g., Athirappilly -> Malakkappara -> Valparai / Munnar -> Top Station / Wayanad Thamarassery Churam]
- **Start / Mid / End Coordinates & Elevations:**
  - Start: [PLACE 1 — Elevation m]
  - Waypoints: [PLACE 2 — Elevation m], [PLACE 3 — Elevation m]
  - End: [PLACE 4 — Elevation m]
- **Total Distance & Hairpin Bends / Forest Zones:** [XX km, XX bends, wildlife/monsoon warnings]
- **POI Photo Cards (3–5 verified images):** [List landmarks for polaroid photo drops]

### 2. Technical Architecture (Three.js DEM + HyperFrames)
- **Step 1 (Script-First Rule):** Output clean Kochi-slang Malayalam narration (`SCRIPT.md` + `elevenlabs_narration.txt`) and wait for ElevenLabs voiceover audio (`assets/audio/voiceover.mp3`) before locking scene timing.
- **Step 2 (3D Basemap):** Build Three.js 3D relief terrain mesh (`assets/map/terrain_data.js` + `satellite.jpg`) with orbital 0° -> 55° elevation plunge camera following the glowing `#FFB800` GPS path (leading the vehicle marker by 15%).
- **Step 3 (HyperFrames Overlay Layers):**
  - `compositions/scene-01-geomap.html`: 3D terrain flythrough / basemap video sync.
  - `compositions/hud-overlay.html`: Live frosted telemetry pill (KM odometer, Elevation meters, Temperature/Alert badges in `#FF3B30`).
  - `compositions/captions-malayalam.html`: Single-line active-word amber Malayalam captions (Kalkandam Unicode).
- **Step 4 (Audio & Exports):** Layer atmospheric bed (`bed_atmos.wav`), `sfx_plunge.wav`, `sfx_ping.wav`, `sfx_border.wav`, plus 9:16 cover poster and `INSTAGRAM_CAPTION.md`.
```
