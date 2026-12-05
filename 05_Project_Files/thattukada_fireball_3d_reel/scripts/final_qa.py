import glob
import json
import os
import subprocess
import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw

ROOT = r"d:\vid editting\05_Project_Files\thattukada_fireball_3d_reel"
FINAL_MP4 = os.path.join(ROOT, "out", "final.mp4")
QA_FRAMES = os.path.join(ROOT, "out", "qa_frames")
os.makedirs(QA_FRAMES, exist_ok=True)

print("Extracting 1fps and 10fps sample frames from final.mp4...")
subprocess.run(
    ["ffmpeg", "-y", "-v", "error", "-i", FINAL_MP4, "-vf", "scale=270:480,fps=10", os.path.join(QA_FRAMES, "f10_%04d.jpg")],
    check=True,
)
subprocess.run(
    ["ffmpeg", "-y", "-v", "error", "-i", FINAL_MP4, "-vf", "scale=270:480,fps=1", os.path.join(QA_FRAMES, "f1_%03d.jpg")],
    check=True,
)

f10 = sorted(glob.glob(os.path.join(QA_FRAMES, "f10_*.jpg")))
prev_y = None
static_count = 0
black_frames = 0
white_frames = 0
lum_means, lum_stds, p5s, p95s, vigs, sats = [], [], [], [], [], []

for idx, fp in enumerate(f10):
    img = Image.open(fp).convert("RGB")
    arr = np.array(img, dtype=np.float32)
    y = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    m_y = float(np.mean(y))
    if m_y < 12.0:
        black_frames += 1
    if m_y > 240.0:
        white_frames += 1
    if prev_y is not None:
        active = float(np.mean(np.abs(y - prev_y) > 2.5))
        if active < 0.015:
            static_count += 1
    prev_y = y

    if idx % 5 == 0:
        lum_means.append(m_y)
        lum_stds.append(float(np.std(y)))
        p5s.append(float(np.percentile(y, 5)))
        p95s.append(float(np.percentile(y, 95)))
        h, w, _ = arr.shape
        cy = float(np.mean(y[int(h * 0.32) : int(h * 0.68), int(w * 0.32) : int(w * 0.68)]))
        bm = np.ones((h, w), dtype=bool)
        bm[int(h * 0.15) : int(h * 0.85), int(w * 0.15) : int(w * 0.85)] = False
        by = float(np.mean(y[bm]))
        vigs.append(cy / max(by, 1.0))
        hsv = np.array(img.convert("HSV"), dtype=np.float32)
        sats.append(float(np.mean(hsv[:, :, 1]) / 255.0 * 100.0))

static_pct = 100.0 * static_count / max(1, len(f10) - 1)

f1 = sorted(glob.glob(os.path.join(QA_FRAMES, "f1_*.jpg")))
cols, rows = 8, 14
sheet = Image.new("RGB", (cols * 270, rows * 480), (15, 15, 20))
for i, fp in enumerate(f1[: cols * rows]):
    im = Image.open(fp)
    dr = ImageDraw.Draw(im)
    dr.rectangle([4, 4, 66, 26], fill=(0, 0, 0))
    dr.text((8, 9), f"{i:03d}s", fill=(255, 255, 255))
    sheet.paste(im, ((i % cols) * 270, (i // cols) * 480))
sheet_path = os.path.join(ROOT, "out", "final_1fps_sheet.jpg")
sheet.save(sheet_path, quality=88)

qa_wav = os.path.join(QA_FRAMES, "final_audio.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", FINAL_MP4, "-vn", "-ar", "48000", "-ac", "1", qa_wav], check=True)
x, sr = sf.read(qa_wav, dtype="float32")
audio_rms_db = 20.0 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
audio_pk_db = 20.0 * np.log10(np.max(np.abs(x)) + 1e-9)

report = {
    "samples_checked_10fps": len(f10),
    "black_frames": black_frames,
    "white_frames": white_frames,
    "static_pct": round(static_pct, 2),
    "moving_pct": round(100.0 - static_pct, 2),
    "mean_luma": round(float(np.mean(lum_means)), 1),
    "std_luma": round(float(np.mean(lum_stds)), 1),
    "p5_avg": round(float(np.mean(p5s)), 1),
    "p95_avg": round(float(np.mean(p95s)), 1),
    "vignette_ratio": round(float(np.mean(vigs)), 2),
    "sat_pct": round(float(np.mean(sats)), 1),
    "muxed_audio_rms_dbfs": round(float(audio_rms_db), 2),
    "muxed_audio_peak_dbfs": round(float(audio_pk_db), 2),
    "final_sheet": sheet_path,
}

# 3. Full 60fps 1-frame pop glitch scan
raw_gray = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", FINAL_MP4, "-vf", "scale=90:160", "-f", "rawvideo", "-pix_fmt", "gray", "-"],
    capture_output=True, check=True,
).stdout
arr_g = np.frombuffer(raw_gray, dtype=np.uint8).reshape(-1, 160, 90).astype(np.float32)
d_g = np.mean(np.abs(arr_g[1:] - arr_g[:-1]), axis=(1, 2))
pops = [int(i + 1) for i in range(len(d_g) - 1) if d_g[i] > 18.0 and d_g[i + 1] > 18.0]
report["pop_glitches_count"] = len(pops)
report["pop_glitches_sample"] = pops[:20]

with open(os.path.join(ROOT, "out", "final_qa.json"), "w", encoding="utf-8") as f:
    json.dump(report, f, indent=2)
print("FINAL QA REPORT:", json.dumps(report, indent=2))
