import glob
import json
import os
import numpy as np
from PIL import Image, ImageDraw

ROOT = r"d:\vid editting\05_Project_Files\nalukettu_3d_reel"
STILLS_DIR = os.path.join(ROOT, "out", "stills")
files = sorted(glob.glob(os.path.join(STILLS_DIR, "f_*.png")))
assert files, "No stills found!"

rows = []
thumbs = []
for fp in files:
    img = Image.open(fp).convert("RGB")
    arr = np.array(img, dtype=np.float32)
    # BT.709 luma (0..255)
    y = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    p5 = float(np.percentile(y, 5))
    p95 = float(np.percentile(y, 95))
    mean_y = float(np.mean(y))
    std_y = float(np.std(y))
    deep_pct = float(np.mean(y < 45.0) * 100.0)

    # Vignette: center 35% box vs outer 15% border
    h, w, _ = arr.shape
    cy0, cy1 = int(h * 0.32), int(h * 0.68)
    cx0, cx1 = int(w * 0.32), int(w * 0.68)
    center_y = float(np.mean(y[cy0:cy1, cx0:cx1]))
    border_mask = np.ones((h, w), dtype=bool)
    border_mask[int(h * 0.15) : int(h * 0.85), int(w * 0.15) : int(w * 0.85)] = False
    border_y = float(np.mean(y[border_mask]))
    vig_ratio = center_y / max(border_y, 1.0)

    # HSV saturation %
    hsv = np.array(img.convert("HSV"), dtype=np.float32)
    mean_sat = float(np.mean(hsv[:, :, 1]) / 255.0 * 100.0)
    warmth = float(np.mean(arr[:, :, 0] - arr[:, :, 2]))

    # Check bottom 15% safe zone (y >= 0.85 * h) for bright caption pixels
    bot = arr[int(h * 0.85) :, :, :]
    # Pure white caption check in bottom 15% (R,G,B > 245)
    white_bot_pct = float(np.mean((bot[:, :, 0] > 248) & (bot[:, :, 1] > 248) & (bot[:, :, 2] > 248)) * 100.0)

    name = os.path.basename(fp)
    rows.append({
        "file": name,
        "mean_luma": round(mean_y, 1),
        "std_luma": round(std_y, 1),
        "p5": round(p5, 1),
        "p95": round(p95, 1),
        "deep_shadow_pct": round(deep_pct, 1),
        "vignette_ratio": round(vig_ratio, 2),
        "sat_pct": round(mean_sat, 1),
        "warmth": round(warmth, 1),
    })

    # Make labeled thumbnail for contact sheet
    th = img.resize((270, 480))
    dr = ImageDraw.Draw(th)
    dr.rectangle([4, 4, 100, 28], fill=(0, 0, 0))
    dr.text((10, 9), name.replace(".png", ""), fill=(255, 255, 255))
    thumbs.append(th)

# Build 6x3 contact sheet
cols, rws = 6, (len(thumbs) + 5) // 6
sheet = Image.new("RGB", (cols * 270, rws * 480), (15, 15, 20))
for i, th in enumerate(thumbs):
    sheet.paste(th, ((i % cols) * 270, (i // cols) * 480))
sheet_path = os.path.join(ROOT, "out", "stills_sheet.jpg")
sheet.save(sheet_path, quality=90)

summary = {
    "mean_luma": round(float(np.mean([r["mean_luma"] for r in rows])), 1),
    "std_luma": round(float(np.mean([r["std_luma"] for r in rows])), 1),
    "p5_avg": round(float(np.mean([r["p5"] for r in rows])), 1),
    "p5_min": round(float(np.min([r["p5"] for r in rows])), 1),
    "p95_avg": round(float(np.mean([r["p95"] for r in rows])), 1),
    "deep_shadow_pct_avg": round(float(np.mean([r["deep_shadow_pct"] for r in rows])), 1),
    "vignette_ratio_avg": round(float(np.mean([r["vignette_ratio"] for r in rows])), 2),
    "sat_pct_avg": round(float(np.mean([r["sat_pct"] for r in rows])), 1),
    "per_frame": rows,
}
with open(os.path.join(ROOT, "out", "stills_audit.json"), "w", encoding="utf-8") as f:
    json.dump(summary, f, indent=2)
print(json.dumps({k: v for k, v in summary.items() if k != "per_frame"}, indent=2))
print("Saved sheet to", sheet_path)
