import os
from PIL import Image
import numpy as np

def examine_frame_features(vid_name, frame_indices):
    vid_dir = rf"d:\vid editting\research\reference_analysis\{vid_name}\frames"
    print(f"\n================ Visual Inspection: {vid_name} ================")
    for idx in frame_indices:
        fpath = os.path.join(vid_dir, f"{idx:03d}.jpg")
        if not os.path.exists(fpath):
            continue
        with Image.open(fpath) as img:
            w, h = img.size
            arr = np.array(img)
            # Sample top, middle, bottom
            top_strip = arr[int(h*0.08):int(h*0.25), int(w*0.1):int(w*0.9)]
            mid_strip = arr[int(h*0.4):int(h*0.6), int(w*0.1):int(w*0.9)]
            bot_strip = arr[int(h*0.75):int(h*0.92), int(w*0.1):int(w*0.9)]
            
            # Check high brightness pixels (often text or graphics)
            top_white_px = np.sum((top_strip[:, :, 0] > 220) & (top_strip[:, :, 1] > 220) & (top_strip[:, :, 2] > 220))
            mid_white_px = np.sum((mid_strip[:, :, 0] > 220) & (mid_strip[:, :, 1] > 220) & (mid_strip[:, :, 2] > 220))
            bot_white_px = np.sum((bot_strip[:, :, 0] > 220) & (bot_strip[:, :, 1] > 220) & (bot_strip[:, :, 2] > 220))
            
            # Check saturated color pixels (amber/yellow #FFB800, red, cyan)
            # Amber/yellow: R > 200, G > 150, B < 80
            amber_px = np.sum((arr[:, :, 0] > 200) & (arr[:, :, 1] > 140) & (arr[:, :, 2] < 80))
            # Cyan: R < 80, G > 180, B > 200
            cyan_px = np.sum((arr[:, :, 0] < 80) & (arr[:, :, 1] > 180) & (arr[:, :, 2] > 200))
            # Dark background: R < 35, G < 35, B < 35
            dark_bg_ratio = np.mean((arr[:, :, 0] < 35) & (arr[:, :, 1] < 35) & (arr[:, :, 2] < 35))

            print(f"Frame {idx:03d} ({w}x{h}):")
            print(f"  White text pixels -> Top: {top_white_px}, Mid: {mid_white_px}, Bot: {bot_white_px}")
            print(f"  Accent pixels     -> Amber/Yellow: {amber_px}, Cyan: {cyan_px}")
            print(f"  Dark BG coverage  -> {dark_bg_ratio*100:.1f}%")

if __name__ == "__main__":
    examine_frame_features("vid1", [1, 5, 10, 20, 30, 50, 70, 90])
    examine_frame_features("vid2", [1, 4, 7, 15, 25, 40, 60, 85])
    examine_frame_features("vid3", [1, 10, 20, 40, 70, 85, 95])
