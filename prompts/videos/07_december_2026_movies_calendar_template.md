# Template 07: Monthly Movie Release Calendar & Box-Office Clash Countdown

> **Reference Project:** `05_Project_Files/december_2026_movies_reel`  
> **Skills Required:** `motion-doctrine`, `cut-the-curve`, `seam-craft`, `captions-overlay`, `script`, `earshot`  
> **Format:** 9:16 Vertical (`1080×1920`), 90–165s, HyperFrames + Stick Host + Poster Grid Carousel

## Copy-Paste Template Prompt

```text
Create a `@keralainframe` Monthly Movie Release Calendar & Clash Reel following `05_Project_Files/december_2026_movies_reel`.

### 1. Release Calendar Inputs
- **Month & Year:** [e.g., JANUARY 2027 / ONAM 2027]
- **Release Windows (grouped by date):**
  - **[DATE 1]:** [List Malayalam + Pan-India + Hollywood titles]
  - **[DATE 2]:** [List titles]
  - **[DATE 3 — CLASH WINDOW]:** [Highlight mega box-office clash, e.g., Film A vs Film B]
  - **[DATE 4 — FESTIVAL / HOLIDAY]:** [List titles]
- **Special Highlight Segment:** [e.g., Biggest Clash of the Month / OTT Surprise Drop]
- **Host Overlay:** Persistent animated `stick-host.html` reacting to dates and clashes.

### 2. HyperFrames Architecture
- `scene-hook.html` -> Date-grouped scenes (`scene-date01.html`, `scene-date02-ml.html`, `scene-date02-pan.html`, `scene-clash.html`, etc.) -> `scene-outro.html`.
- Store all verified movie posters in `assets/posters/` numbered sequentially (`01_...jpg`).
- Use frosted date-pill headers (`#161922`), amber date highlights (`#FFB800`), spring-overshoot poster card pops (`card_pop.wav`, `shutter.wav`, `whoosh_cut.wav`), and `captions-malayalam.html`.
- Generate `cover_poster.html` showcasing the top 3–5 headline releases in a 3:4 grid-safe cover PNG.
```
