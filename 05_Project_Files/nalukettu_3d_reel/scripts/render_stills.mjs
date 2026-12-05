import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const ROOT = path.resolve("d:/vid editting/05_Project_Files/nalukettu_3d_reel");
const OUT_DIR = path.join(ROOT, "out", "stills");
fs.mkdirSync(OUT_DIR, { recursive: true });

// 1 key frame per shot + 1 directional whip frame (f=134)
const FRAMES = [45, 134, 200, 315, 385, 490, 600, 705, 830, 950, 1030, 1110, 1210, 1330, 1490, 1595, 1690, 1830];

const entry = path.join(ROOT, "src", "index.ts");
console.log("Bundling", entry);
const serveUrl = await bundle({ entryPoint: entry });
const comp = await selectComposition({ serveUrl, id: "NalukettuShort" });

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
