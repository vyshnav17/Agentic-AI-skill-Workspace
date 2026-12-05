import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const ROOT = path.resolve("d:/vid editting/05_Project_Files/thattukada_fireball_3d_reel");
const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src", "index.ts") });
const comp = await selectComposition({ serveUrl, id: "ThattukadaShort" });

const t0 = Date.now();
await renderMedia({
  composition: comp,
  serveUrl,
  codec: "h264",
  crf: 16,
  outputLocation: path.join(ROOT, "out", "bench_d3d.mp4"),
  frameRange: [0, 59],
  concurrency: 4,
  chromeMode: "chrome-for-testing",
  chromiumOptions: {
    gl: "angle",
    flags: {
      "ignore-gpu-blocklist": true,
      "use-angle": "d3d11",
    },
  },
  onProgress: ({ progress }) => {
    const pct = Math.round(progress * 100);
    if (pct % 25 === 0) console.log("Progress:", pct + "%", Math.round((Date.now() - t0) / 1000) + "s");
  },
});
console.log("60 frames took", ((Date.now() - t0) / 1000).toFixed(1), "s");
