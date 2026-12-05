import os
import json
import numpy as np
from PIL import Image

def get_dominant_colors(image, num_colors=5):
    # Resize for fast processing
    small_img = image.resize((100, 100))
    # Quantize to find dominant colors
    quantized = small_img.quantize(colors=num_colors, method=Image.Quantize.MEDIANCUT)
    palette = quantized.getpalette()[:num_colors*3]
    colors = []
    for i in range(0, len(palette), 3):
        r, g, b = palette[i], palette[i+1], palette[i+2]
        hex_code = f"#{r:02x}{g:02x}{b:02x}".upper()
        colors.append({"rgb": (r, g, b), "hex": hex_code})
    return colors

def analyze_video(vid_name, vid_dir):
    frames_dir = os.path.join(vid_dir, "frames")
    if not os.path.exists(frames_dir):
        print(f"Directory not found: {frames_dir}")
        return None

    files = sorted([f for f in os.listdir(frames_dir) if f.endswith(".jpg")])
    if not files:
        print(f"No frames found in {frames_dir}")
        return None

    print(f"\n==========================================")
    print(f"Analyzing {vid_name}: {len(files)} frames (1 fps sampling)")
    print(f"==========================================")

    prev_arr = None
    diffs = []
    cuts = []
    zooms = []
    all_colors = []

    for idx, fname in enumerate(files):
        img_path = os.path.join(frames_dir, fname)
        with Image.open(img_path) as img:
            rgb_img = img.convert("RGB")
            arr = np.array(rgb_img, dtype=np.float32)

            # Gray conversion for cut detection
            gray = 0.2989 * arr[:, :, 0] + 0.5870 * arr[:, :, 1] + 0.1140 * arr[:, :, 2]

            if prev_arr is not None:
                diff = np.mean(np.abs(gray - prev_arr))
                diffs.append((idx, float(diff)))
                if diff > 28.0: # Cut threshold
                    cuts.append(idx)
                elif diff > 8.0: # Motion/zoom threshold
                    zooms.append(idx)

            prev_arr = gray

            # Sample dominant colors every 10 seconds
            if idx % 10 == 0 or idx in [1, 5]:
                dom = get_dominant_colors(rgb_img, num_colors=3)
                all_colors.append({"frame_sec": idx, "colors": [c["hex"] for c in dom]})

    # Shot duration calculations
    shot_durations = []
    prev_c = 0
    for c in cuts:
        shot_durations.append(c - prev_c)
        prev_c = c
    if len(files) > prev_c:
        shot_durations.append(len(files) - prev_c)

    avg_shot_duration = np.mean(shot_durations) if shot_durations else len(files)
    median_shot_duration = np.median(shot_durations) if shot_durations else len(files)

    print(f"Total Duration: ~{len(files)}s")
    print(f"Total Cuts Detected: {len(cuts)}")
    print(f"Cut Timestamps (s): {cuts}")
    print(f"Average Shot Duration (ASD): {avg_shot_duration:.2f}s (Median: {median_shot_duration:.1f}s)")
    print(f"Continuous Motion / Zoom Frames: {len(zooms)}s ({len(zooms)/len(files)*100:.1f}% of video)")
    print(f"Color Samples: {all_colors[:4]}")

    results = {
        "video": vid_name,
        "duration_sec": len(files),
        "cuts_count": len(cuts),
        "cuts_timestamps": cuts,
        "avg_shot_duration": round(float(avg_shot_duration), 2),
        "median_shot_duration": round(float(median_shot_duration), 2),
        "motion_frames_count": len(zooms),
        "motion_ratio": round(len(zooms)/len(files), 2),
        "color_samples": all_colors
    }

    out_json = os.path.join(vid_dir, "frame_metrics.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)

    return results

if __name__ == "__main__":
    v1 = analyze_video("vid1_explain_the_planet_0002", r"d:\vid editting\research\reference_analysis\vid1")
    v2 = analyze_video("vid2_explain_the_planet_0003", r"d:\vid editting\research\reference_analysis\vid2")
    v3 = analyze_video("vid3_suvith_talks_0001", r"d:\vid editting\research\reference_analysis\vid3")
