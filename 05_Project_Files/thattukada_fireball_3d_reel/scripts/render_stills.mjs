import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const ROOT = path.resolve("d:/vid editting/05_Project_Files/thattukada_fireball_3d_reel");
const OUT_DIR = path.join(ROOT, "out", "stills");
fs.mkdirSync(OUT_DIR, { recursive: true });

// Keyframes across all 4 beats, mouth-sync dialogues, foreground wipes, X-ray, cooker analogy, fireball, and cold payoff @ 60fps:
const FRAMES = [
  60,    // 1.0s: Hook blazing pan + tawa sliding
  375,   // 6.2s: Unni mouth-sync ("Ini samaadhaanathode...")
  720,   // 12.0s: Shaji mouth-sync ("Ninte kadayude...")
  876,   // 14.6s: Wipe #1 past wooden post + directional blur
  1000,  // 16.7s: Street crowd panic off chairs
  1710,  // 28.5s: Water bottle toss + Shaji taunt
  2320,  // 38.7s: Overhead street crane wide
  2640,  // 44.0s: Shaji crowd cheer ("Shaji Mass!")
  2860,  // 47.7s: Unni pouring meter chaya
  3330,  // 55.5s: Shaji shoving CLOSED board
  4180,  // 69.7s: Orbit behind Shaji revealing unattended blaze
  4550,  // 75.8s: Pan X-ray cutaway (Oil 0.92 vs Water 1.0)
  4980,  // 83.0s: 1.5s Pressure Cooker whistle blast analogy
  5160,  // 86.0s: 1,700x steam explosion + burning oil particles
  5520,  // 92.0s: Unni tawa sealing Oxygen out
  6080,  // 101.3s: 20ft HDR Fireball + cat tail puff
  6280,  // 104.7s: Soot-black Shaji shock CU
  6550,  // 109.2s: Unni final cold pazhampori bite ("Ithaanu samaadhaanam.")
];

const entry = path.join(ROOT, "src", "index.ts");
console.log("Bundling", entry);
const serveUrl = await bundle({ entryPoint: entry });
const comp = await selectComposition({ serveUrl, id: "ThattukadaShort" });

for (const frame of FRAMES) {
  const outPath = path.join(OUT_DIR, `f_${String(frame).padStart(4, "0")}.png`);
  await renderStill({
    composition: comp,
    serveUrl,
    output: outPath,
    frame,
    scale: 0.5, // fast 540x960 preview gate
    chromiumOptions: { gl: "angle" },
  });
  console.log("Rendered", outPath);
}
console.log("All stills rendered!");
