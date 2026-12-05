# Form 05: Geo-Documentary Route, Coordinates & Telemetry HUD Form

Use with skills: `kaz-map-animation`, `motion-doctrine`, `earshot`, and `brand/BRAND_DESIGN_SYSTEM.md`.

```markdown
## GEO-DOCUMENTARY ROUTE & TELEMETRY FORM

- **Project Slug:** `[e.g., wayanad_churam_3d_reel]`
- **Route / Region Title:** `[INSERT ROUTE OR REGION]`
- **Map Mode:** `[ ] 3D Relief DEM Terrain (Three.js)   [ ] Satellite + SVG Borders (HyperFrames)   [ ] GIS Archive`
- **Route Line Color:** `[x] Electric Amber #FFB800 (Road)   [ ] Hyper Cyan #00E5FF (Rail / Water)`

### Waypoints & Coordinates
| # | Place Name | Lat, Lng | Elevation (m) | Key Fact / POI Photo |
|---|---|---|---|---|
| 1 | `[Start Point]` | `[__, __]` | `[___ m]` | `[Photo filename / note]` |
| 2 | `[Midpoint 1]` | `[__, __]` | `[___ m]` | `[Photo filename / note]` |
| 3 | `[Midpoint 2]` | `[__, __]` | `[___ m]` | `[Photo filename / note]` |
| 4 | `[Destination]` | `[__, __]` | `[___ m]` | `[Photo filename / note]` |

### Frosted HUD Telemetry Pills (Top Third, `Y: 0–270px`)
- `[x]` Live Distance Odometer (`KM`)
- `[ ]` Elevation Gauge (`M` above sea level)
- `[ ]` Drive Time / Speed Tracker
- `[ ]` Price / Fuel / Tax Savings Badge (`#30D158`)
- `[ ]` Warning / Monsoon / Wildlife Alert Banner (`#FF3B30`)

### Camera & Motion Checklist
- `[x]` Continuous camera flight across >80% of runtime
- `[x]` 0° orbital -> 55° perspective elevation plunge (`cubic-bezier(0.25, 1, 0.5, 1)`)
- `[x]` 1.15x POI punch-in on milestone arrivals + polaroid photo drop (`rotate: -2deg`)
- `[x]` Bottom 15% dead zone (`Y > 1630px`) strictly empty
```
