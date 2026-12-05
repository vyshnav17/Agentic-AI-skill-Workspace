import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const ROOT = path.resolve("d:/vid editting/05_Project_Files/thattukada_fireball_3d_reel");
const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src", "index.ts") });
const comp = await selectComposition({ serveUrl, id: "ThattukadaShort" });

const t0 = Date.now();
let lastPct = -1;
await renderMedia({
  composition: comp,
  serveUrl,
  codec: "h264",
  crf: 16,
  outputLocation: path.join(ROOT, "out", "video.mp4"),
  concurrency: 4,
  chromiumOptions: {
    gl: "angle",
  },
  onProgress: ({ progress, renderedFrames, encodedFrames }) => {
    const pct = Math.floor(progress * 100);
    if (pct !== lastPct && (pct % 5 === 0 || pct === 100)) {
      lastPct = pct;
      const elapsed = ((Date.now() - t0) / 60000).toFixed(1);
      console.log(`[${elapsed}m] ${pct}% | rendered=${renderedFrames}/${comp.durationInFrames} | encoded=${encodedFrames}/${comp.durationInFrames}`);
    }
  },
});
console.log("RENDER COMPLETE in", ((Date.now() - t0) / 60000).toFixed(2), "min");
