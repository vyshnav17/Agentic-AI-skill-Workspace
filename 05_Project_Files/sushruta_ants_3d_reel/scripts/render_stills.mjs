import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const ROOT = path.resolve("d:/vid editting/05_Project_Files/sushruta_ants_3d_reel");
const OUT_DIR = path.join(ROOT, "out", "stills");
fs.mkdirSync(OUT_DIR, { recursive: true });

// 1 key frame per shot + whip + CTA frame (or pass specific frames via CLI args)
const DEFAULT_FRAMES = [45, 134, 173, 240, 420, 560, 660, 720, 780, 880, 995, 1140, 1310, 1410, 1580, 1650, 1715, 1858, 1920];
const cliFrames = process.argv.slice(2).map(Number).filter((n) => !Number.isNaN(n));
const FRAMES = cliFrames.length ? cliFrames : DEFAULT_FRAMES;

const entry = path.join(ROOT, "src", "index.ts");
console.log("Bundling", entry);
const serveUrl = await bundle({ entryPoint: entry });
const comp = await selectComposition({ serveUrl, id: "SushrutaAntsShort" });

for (const frame of FRAMES) {
  const outPath = path.join(OUT_DIR, `f_${String(frame).padStart(4, "0")}.png`);
  await renderStill({
    composition: comp,
    serveUrl,
    output: outPath,
    frame,
    scale: 0.5,
    chromiumOptions: { gl: "angle" },
  });
  console.log("Rendered", outPath);
}

const coverComp = await selectComposition({ serveUrl, id: "CoverPoster" });
const coverPath = path.join(ROOT, "out", "cover_poster.png");
await renderStill({
  composition: coverComp,
  serveUrl,
  output: coverPath,
  scale: 1,
  chromiumOptions: { gl: "angle" },
});
console.log("Rendered cover", coverPath);
