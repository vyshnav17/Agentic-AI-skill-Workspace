import os
import json
import numpy as np
import wave

def analyze_audio(vid_name, wav_path, cuts_timestamps):
    if not os.path.exists(wav_path):
        print(f"File not found: {wav_path}")
        return

    with wave.open(wav_path, "rb") as wf:
        n_channels = wf.getnchannels()
        sampwidth = wf.getsampwidth()
        framerate = wf.getframerate()
        n_frames = wf.getnframes()
        raw_data = wf.readframes(n_frames)

    duration = n_frames / framerate
    audio = np.frombuffer(raw_data, dtype=np.int16).astype(np.float32) / 32768.0

    # Frame window of 50ms for energy/transient envelope
    win_size = int(framerate * 0.05) # 50ms
    hop_size = int(framerate * 0.025) # 25ms (40 points per sec)
    
    times = []
    rms_db = []
    
    for i in range(0, len(audio) - win_size, hop_size):
        chunk = audio[i:i+win_size]
        rms = np.sqrt(np.mean(chunk**2))
        db = 20 * np.log10(rms + 1e-9)
        times.append(i / framerate)
        rms_db.append(db)

    rms_db = np.array(rms_db)
    times = np.array(times)

    # Detect sharp transient energy rises (whooshes, impacts, pop SFX)
    diff_db = np.diff(rms_db)
    transients = []
    for idx, d in enumerate(diff_db):
        if d > 12.0: # Sudden surge >12dB in 25ms
            t = float(times[idx])
            transients.append(round(t, 2))

    # Cluster transients within 0.3s
    clustered_transients = []
    for t in transients:
        if not clustered_transients or (t - clustered_transients[-1] > 0.4):
            clustered_transients.append(t)

    # Check alignment between transients and visual cuts
    aligned_sfx = []
    for c in cuts_timestamps:
        matching = [t for t in clustered_transients if abs(t - c) <= 0.3]
        if matching:
            aligned_sfx.append({"cut_sec": c, "sfx_transient_sec": matching[0]})

    print(f"\n--- Audio & SFX Analysis: {vid_name} ---")
    print(f"Duration: {duration:.2f}s | Sample Rate: {framerate}Hz")
    print(f"Overall Average Loudness: {np.mean(rms_db):.1f} dBFS | Max Peak: {np.max(rms_db):.1f} dBFS")
    print(f"Total Detected SFX / Transient Hits: {len(clustered_transients)}")
    print(f"Sample SFX Timestamps (s): {clustered_transients[:15]}")
    print(f"Cuts with direct SFX sync: {len(aligned_sfx)} / {len(cuts_timestamps)} ({(len(aligned_sfx)/(len(cuts_timestamps)+1e-5))*100:.1f}%)")

    return {
        "video": vid_name,
        "avg_loudness_dbfs": round(float(np.mean(rms_db)), 1),
        "max_peak_dbfs": round(float(np.max(rms_db)), 1),
        "total_transients": len(clustered_transients),
        "sfx_timestamps": clustered_transients,
        "cut_synced_sfx": aligned_sfx
    }

if __name__ == "__main__":
    for i, name in enumerate(["vid1", "vid2", "vid3"], 1):
        vdir = rf"d:\vid editting\research\reference_analysis\{name}"
        wav = os.path.join(vdir, "audio.wav")
        metrics_file = os.path.join(vdir, "frame_metrics.json")
        cuts = []
        if os.path.exists(metrics_file):
            with open(metrics_file, "r") as f:
                cuts = json.load(f).get("cuts_timestamps", [])
        res = analyze_audio(name, wav, cuts)
        with open(os.path.join(vdir, "audio_metrics.json"), "w") as f:
            json.dump(res, f, indent=2)
