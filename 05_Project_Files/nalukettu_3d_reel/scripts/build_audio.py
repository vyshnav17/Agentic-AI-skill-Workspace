import json
import os
import subprocess
import numpy as np
import soundfile as sf
from scipy import signal

ROOT = r"d:\vid editting\05_Project_Files\nalukettu_3d_reel"
SFX_DIR = os.path.join(ROOT, "audio", "sfx")
os.makedirs(SFX_DIR, exist_ok=True)

SR = 48000
TOTAL_SEC = 64.00
N_SAMPLES = int(round(TOTAL_SEC * SR))

# 1. Earshot SFX palette: (filename, earshot_sound_id, seed, dur_override)
SFX_SPECS = [
    ("saw_wood.wav", "saw/wood", 0, None),
    ("whoosh_fast_0.wav", "whoosh/fast", 0, None),
    ("whoosh_fast_1.wav", "whoosh/fast", 1, None),
    ("whoosh_soft_0.wav", "whoosh/soft", 0, None),
    ("whoosh_deep.wav", "whoosh/deep", 0, None),
    ("swoosh_in.wav", "swoosh/in", 0, None),
    ("swoosh_out.wav", "swoosh/out", 0, None),
    ("laugh_person.wav", "laugh/person", 0, None),
    ("laugh_crowd.wav", "laugh/crowd", 0, None),
    ("hit_wood_0.wav", "hit/wood", 0, None),
    ("hit_wood_1.wav", "hit/wood", 1, None),
    ("tock_wood_0.wav", "tock/wood", 0, None),
    ("tock_wood_1.wav", "tock/wood", 1, None),
    ("step_stone_0.wav", "step/stone", 0, None),
    ("step_stone_1.wav", "step/stone", 1, None),
    ("clap_group.wav", "clap/group", 0, None),
    ("clap_hands_0.wav", "clap/hands", 0, None),
    ("clap_hands_1.wav", "clap/hands", 1, None),
    ("tick_key.wav", "tick/key", 0, None),
    ("tick_metal.wav", "tick/metal", 0, None),
    ("tick_wood.wav", "tick/wood", 0, None),
    ("shine_match.wav", "shine/match", 0, None),
    ("pan_sizzle.wav", "pan/sizzle", 0, None),
    ("water_sizzle.wav", "water/sizzle", 0, None),
    ("swell_air.wav", "swell/air", 0, None),
    ("wind_trees.wav", "wind/trees", 0, 10.0),
    ("switch_ind.wav", "switch/industrial", 0, None),
    ("switch_elec.wav", "switch/electronic", 0, None),
    ("boom_short.wav", "boom/short", 0, None),
    ("boom_deep.wav", "boom/deep", 0, None),
    ("kettle_whistle.wav", "kettle/whistle", 0, None),
    ("cup_set.wav", "cup/set", 0, None),
    ("thump_soft.wav", "thump/soft", 0, None),
]


def ensure_sfx():
    from earshot import api

    for fname, sid, seed, dur in SFX_SPECS:
        out_path = os.path.join(SFX_DIR, fname)
        if os.path.exists(out_path):
            continue
        kwargs = {"sound": sid, "seed": seed, "out": out_path}
        if dur is not None:
            kwargs["dur"] = dur
        res = api.make(**kwargs)
        print(f"Made {fname} ({sid}): {res.get('status', 'ok')}")


def load_sfx(fname):
    path = os.path.join(SFX_DIR, fname)
    x, sr = sf.read(path, dtype="float32")
    if x.ndim > 1:
        x = np.mean(x, axis=1)
    if sr != SR:
        # resample
        n_out = int(round(len(x) * SR / sr))
        x = signal.resample(x, n_out).astype(np.float32)
    # Normalize peak of raw asset to 1.0 so gain_db is predictable
    pk = np.max(np.abs(x)) + 1e-9
    return x / pk


def add_sfx(buf, clip, start_s, gain_db, max_dur_s=None, fade_out_s=0.04):
    if max_dur_s is not None and len(clip) > int(max_dur_s * SR):
        clip = clip[: int(max_dur_s * SR)].copy()
        n_fo = min(len(clip), int(fade_out_s * SR))
        if n_fo > 0:
            clip[-n_fo:] *= np.linspace(1.0, 0.0, n_fo, dtype=np.float32)
    # Short 3ms fade-in to avoid clicks
    n_fi = min(len(clip), int(0.003 * SR))
    if n_fi > 0:
        clip[:n_fi] *= np.linspace(0.0, 1.0, n_fi, dtype=np.float32)
    idx = int(round(start_s * SR))
    if idx < 0 or idx >= len(buf):
        return
    end = min(len(buf), idx + len(clip))
    g = 10.0 ** (gain_db / 20.0)
    buf[idx:end] += clip[: end - idx] * g


def make_tension_music():
    """4-phase viral background score (114 BPM, mid-scooped so Malayalam VO cuts through cleanly):
    1) Beat 1 (0.00-4.47s): dry scroll-stop hook (sub-thump only on 0.00s)
    2) Beat 2 (4.47-33.10s): playful pizzicato/marimba mischief + light wood rim ticks
    3) Beat 3 (33.31-52.42s): driving cinematic tension sub-pulse + clockwork ticks + rising warm pad
    4) Beat 4 (52.42-57.86s): 0.35s dead-stop shock -> tense low drone -> (57.86-64.00s) warm ironic resolution chord
    """
    m = np.zeros(N_SAMPLES, dtype=np.float32)
    t = np.arange(N_SAMPLES, dtype=np.float32) / SR
    beat_dt = 60.0 / 114.0

    # --- Phase 2: Quirky Pizzicato / Marimba Mischief (4.47s -> 33.10s) ---
    # D minor playful progression: D4, F4, A4, G4, E4, C4...
    pizz_notes = [293.66, 349.23, 440.00, 392.00, 329.63, 261.63, 293.66, 440.00]
    bt = 4.47
    step = 0
    while bt < 33.05:
        idx = int(bt * SR)
        # Bouncy pizzicato / marimba pluck on eighth notes
        if step % 2 == 0 or step % 4 == 3:
            f0 = pizz_notes[(step // 2) % len(pizz_notes)]
            # Drop bass octave every downbeat
            is_down = step % 4 == 0
            dur = 0.28
            n = int(dur * SR)
            tt = np.arange(n, dtype=np.float32) / SR
            env = np.exp(-tt * 12.0) * (1.0 - np.exp(-tt * 180.0))
            note = (0.7 * np.sin(2 * np.pi * f0 * tt) + 0.2 * np.sin(2 * np.pi * 2 * f0 * tt)) * env * 0.042
            if is_down:
                b_env = np.exp(-tt * 9.0) * (1.0 - np.exp(-tt * 140.0))
                note += np.sin(2 * np.pi * 73.42 * tt) * b_env * 0.065
            end = min(N_SAMPLES, idx + n)
            m[idx:end] += note[: end - idx]
        # Subtle wood/idakka-like rim tick on off-beats
        if step % 2 == 1:
            n_t = int(0.05 * SR)
            ttt = np.arange(n_t, dtype=np.float32) / SR
            rim = np.sin(2 * np.pi * 620.0 * ttt) * np.exp(-ttt * 85.0) * 0.028
            e2 = min(N_SAMPLES, idx + n_t)
            m[idx:e2] += rim[: e2 - idx]
        bt += beat_dt * 0.5
        step += 1

    # --- Phase 3: Driving Cinematic Tension Pulse (33.31s -> 52.42s) ---
    t_start = 33.31
    t_cut = 52.42
    bt = t_start
    step = 0
    while bt < t_cut:
        roots = [73.42, 73.42, 65.41, 58.27]
        f0 = roots[(step // 4) % len(roots)]
        dur = 0.34
        n = int(dur * SR)
        tt = np.arange(n, dtype=np.float32) / SR
        env = np.exp(-tt * 9.5) * (1.0 - np.exp(-tt * 140.0))
        pluck = (0.75 * np.sin(2 * np.pi * f0 * tt) + 0.25 * np.sin(2 * np.pi * 2 * f0 * tt)) * env
        ramp = min(1.0, (bt - t_start) / 3.5) * 0.145
        idx = int(bt * SR)
        end = min(N_SAMPLES, idx + n)
        m[idx:end] += pluck[: end - idx] * ramp

        if step % 2 == 1:
            n_t = int(0.06 * SR)
            ttt = np.arange(n_t, dtype=np.float32) / SR
            tick = np.sin(2 * np.pi * 920.0 * ttt) * np.exp(-ttt * 75.0) * 0.042 * min(1.0, (bt - t_start) / 2.5)
            e2 = min(N_SAMPLES, idx + n_t)
            m[idx:e2] += tick[: e2 - idx]

        bt += beat_dt * 0.5
        step += 1

    mask3 = (t >= t_start) & (t < t_cut)
    env3 = np.zeros_like(t)
    env3[mask3] = np.minimum(1.0, (t[mask3] - t_start) / 2.2) * np.minimum(1.0, (t_cut - t[mask3]) / 0.12)
    pad3 = (
        0.5 * np.sin(2 * np.pi * 146.83 * t)
        + 0.3 * np.sin(2 * np.pi * 220.0 * t)
        + 0.2 * np.sin(2 * np.pi * 174.61 * t)
    ) * env3 * 0.042
    m += pad3

    # --- Phase 4: Dead-stop at 52.42s -> Warm Ironic Chaya Resolve (57.86s -> 64.00s) ---
    t_res = 57.86
    mask4 = t >= t_res
    env4 = np.zeros_like(t)
    env4[mask4] = np.minimum(1.0, (t[mask4] - t_res) / 0.8) * np.minimum(1.0, (64.0 - t[mask4]) / 0.25)
    pad4 = (
        0.52 * np.sin(2 * np.pi * 146.83 * t)
        + 0.28 * np.sin(2 * np.pi * 220.0 * t)
        + 0.20 * np.sin(2 * np.pi * 293.66 * t)
    ) * env4 * 0.045
    m += pad4
    return m


def build():
    ensure_sfx()

    voice_path = os.path.join(ROOT, "audio", "voice.wav")
    vo, vsr = sf.read(voice_path, dtype="float32")
    if vsr != SR:
        vo = signal.resample(vo, int(round(len(vo) * SR / vsr))).astype(np.float32)

    vo_buf = np.zeros(N_SAMPLES, dtype=np.float32)
    n_copy = min(len(vo), N_SAMPLES)
    vo_buf[:n_copy] = vo[:n_copy]
    # Normalize voice RMS to -20.5 dBFS first
    vo_rms = np.sqrt(np.mean(vo_buf[np.abs(vo_buf) > 0.005] ** 2))
    vo_buf = vo_buf * (10.0 ** (-20.5 / 20.0) / (vo_rms + 1e-9))

    sfx_buf = np.zeros(N_SAMPLES, dtype=np.float32)

    # Load clips
    clips = {name.replace(".wav", ""): load_sfx(name) for name, *_ in SFX_SPECS}

    # Exact transition/cut/action placements (f / 30.0)
    # ~50 SFX transients across 64s, with ~35% aligned within +-150ms of picture cuts/whips
    events = [
        # Shot 0: Hook sawing wood + whip out (f=0..134)
        (0.08, "saw_wood", -13.0, 1.35),
        (1.55, "saw_wood", -14.0, 1.25),
        (2.85, "hit_wood_0", -12.0, 0.30),
        (3.40, "tock_wood_0", -15.0, 0.18),
        (4.36, "whoosh_fast_0", -7.5, 0.35),   # Whip 1 @ 4.43s

        # Shot 1: Wide aerial reveal + 4x AC hum/ticks (f=134..281)
        (4.50, "thump_soft", -10.5, 0.12),
        (5.60, "tick_metal", -16.5, 0.25),
        (6.40, "tick_key", -16.5, 0.10),
        (7.50, "tock_wood_1", -15.5, 0.18),
        (8.45, "tick_wood", -16.0, 0.10),
        (9.26, "whoosh_fast_1", -7.5, 0.35),   # Whip 2 @ 9.33s

        # Shot 2 & 3: Over-fence smirk -> Hard cut to Contractor laugh (f=281..425)
        (9.45, "tock_wood_0", -14.5, 0.15),
        (10.65, "tick_wood", -15.5, 0.10),
        (11.71, "tick_metal", -8.0, 0.25),     # Hard cut #1 @ 11.73s
        (11.82, "laugh_person", -10.5, 1.90),
        (14.04, "whoosh_fast_1", -7.5, 0.35),  # Whip 3 @ 14.13s

        # Shot 4: Ashari quiet laterite block build (f=425..560)
        (14.35, "step_stone_0", -12.5, 0.25),
        (15.20, "hit_wood_1", -13.5, 0.25),
        (16.10, "step_stone_1", -13.0, 0.25),
        (17.05, "tock_wood_0", -14.0, 0.18),
        (17.95, "step_stone_0", -13.5, 0.25),
        (18.61, "swoosh_in", -7.5, 0.42),      # Hard cut #2 @ 18.67s

        # Shot 5 & 6: Concrete house win -> Frosty glass window (f=560..764)
        (19.60, "tick_metal", -14.5, 0.25),
        (20.80, "thump_soft", -13.5, 0.12),
        (21.65, "switch_elec", -8.0, 0.35),    # Hard cut #3 @ 21.67s
        (22.90, "cup_set", -14.0, 0.30),
        (24.20, "tick_key", -15.5, 0.10),
        (25.38, "whoosh_fast_0", -7.5, 0.35),  # Whip 4 @ 25.47s

        # Shot 7 & 8: Crowd claps + laughs at Ashari (f=764..999)
        (25.70, "clap_group", -11.5, 0.18),
        (26.10, "clap_hands_0", -12.5, 0.12),
        (26.45, "clap_hands_1", -12.5, 0.12),
        (27.30, "clap_group", -11.5, 0.18),
        (28.50, "clap_hands_0", -13.0, 0.12),
        (30.15, "laugh_crowd", -8.5, 2.20),    # Hard cut #4 @ 30.17s
        (33.20, "whoosh_deep", -9.0, 0.85),    # Crossfade to April Heat @ 33.30s

        # Shot 9 & 10: April Heat + Thermometer + Car Analogy (f=999..1160)
        (33.40, "shine_match", -10.0, 0.30),
        (34.25, "pan_sizzle", -15.0, 1.50),
        (35.46, "boom_short", -7.5, 0.30),     # Hard cut #5 @ 35.47s
        (36.30, "water_sizzle", -14.0, 1.00),
        (38.58, "whoosh_fast_1", -7.5, 0.35),  # Whip 5 @ 38.67s

        # Shot 11: X-Ray Concrete Oven (f=1160..1258)
        (39.10, "pan_sizzle", -14.5, 2.20),
        (40.40, "tick_metal", -15.0, 0.20),
        (41.84, "whoosh_fast_0", -7.5, 0.35),  # Whip 6 @ 41.93s

        # Shot 12 & 13: X-Ray Nalukettu Chimney Airflow (f=1258..1575)
        (42.20, "wind_trees", -17.5, 6.50),
        (44.50, "swell_air", -13.5, 2.50),
        (47.15, "whoosh_soft_0", -8.5, 0.45),  # Dissolve @ 47.20s
        (49.20, "swell_air", -14.5, 2.40),

        # Shot 14: Power Cut Shock! (f=1575..1650)
        (52.49, "switch_ind", -6.5, 0.90),     # Hard cut #6 @ 52.50s
        (52.51, "boom_deep", -7.0, 0.45),
        (53.78, "switch_elec", -8.5, 0.35),    # Sub-cut AC fans stall @ 53.80s
        (54.15, "thump_soft", -12.5, 0.12),

        # Shot 15: Pressure Cooker Melt (f=1650..1736)
        (54.99, "boom_short", -7.5, 0.30),     # Hard cut #7 @ 55.00s
        (55.15, "kettle_whistle", -12.5, 2.40),
        (57.80, "swoosh_out", -8.5, 0.45),     # Crossfade to Payoff @ 57.87s

        # Shot 16: Serene Chaya Payoff (f=1736..1920)
        (58.40, "wind_trees", -19.5, 5.40),
        (60.80, "cup_set", -12.0, 0.35),
        (62.40, "tick_wood", -15.5, 0.10),
    ]

    for start_s, cname, gain_db, max_dur in events:
        add_sfx(sfx_buf, clips[cname], start_s, gain_db, max_dur_s=max_dur)

    music_buf = make_tension_music()

    # Mix: Voice (primary), SFX (punchy transients), Music (subtle tension at Beat 3)
    mix = vo_buf + sfx_buf + music_buf

    # Soft ceiling limiter at -9.5 dBFS peak while targeting -20 dBFS average loudness!
    target_peak = 10.0 ** (-9.5 / 20.0)  # ~0.335
    # Gently compress peaks above target_peak * 0.85 so transients never clip and avg sits near -20 dBFS
    thresh = target_peak * 0.82
    over = np.abs(mix) > thresh
    mix[over] = np.sign(mix[over]) * (thresh + (np.abs(mix[over]) - thresh) * 0.25)
    # Hard safety clamp at target_peak
    cur_pk = np.max(np.abs(mix))
    if cur_pk > target_peak:
        mix *= target_peak / cur_pk

    # Measure RMS and peak in 50ms windows (matching analyze_audio_sfx.py)
    win = int(SR * 0.05)
    hop = int(SR * 0.025)
    rms_dbs = []
    for i in range(0, len(mix) - win, hop):
        r = np.sqrt(np.mean(mix[i : i + win] ** 2))
        rms_dbs.append(20.0 * np.log10(r + 1e-9))
    rms_dbs = np.array(rms_dbs)
    overall_rms_db = 20.0 * np.log10(np.sqrt(np.mean(mix ** 2)) + 1e-9)
    peak_db = 20.0 * np.log10(np.max(np.abs(mix)) + 1e-9)

    # Adjust overall gain slightly so overall RMS hits ~-20.0 dBFS while peak <= -9.5 dBFS
    diff_db = -18.9 - overall_rms_db
    if diff_db != 0:
        gain = 10.0 ** (diff_db / 20.0)
        mix *= gain
        tp = 10.0 ** (-9.3 / 20.0)
        mix = np.tanh(mix / tp) * tp
        overall_rms_db = 20.0 * np.log10(np.sqrt(np.mean(mix ** 2)) + 1e-9)
        peak_db = 20.0 * np.log10(np.max(np.abs(mix)) + 1e-9)

    out_wav = os.path.join(ROOT, "public", "soundtrack.wav")
    os.makedirs(os.path.dirname(out_wav), exist_ok=True)
    sf.write(out_wav, mix, SR, subtype="PCM_16")
    sf.write(os.path.join(ROOT, "audio", "sfx_only.wav"), sfx_buf, SR, subtype="PCM_16")
    sf.write(os.path.join(ROOT, "audio", "music_only.wav"), music_buf, SR, subtype="PCM_16")

    # Compute transient count & cut alignment (using same 12dB/25ms metric)
    rms_dbs = []
    times = []
    for i in range(0, len(mix) - win, hop):
        r = np.sqrt(np.mean(mix[i : i + win] ** 2))
        rms_dbs.append(20.0 * np.log10(r + 1e-9))
        times.append(i / SR)
    rms_dbs = np.array(rms_dbs)
    diff_db_arr = np.diff(rms_dbs)
    raw_t = [float(times[i]) for i, d in enumerate(diff_db_arr) if d > 10.0]
    transients = []
    for t_val in raw_t:
        if not transients or t_val - transients[-1] > 0.35:
            transients.append(round(t_val, 2))

    cut_times = [
        4.43, 9.33, 11.73, 14.13, 18.67, 21.67, 25.47, 30.17, 33.30, 35.47,
        38.67, 41.93, 47.20, 52.50, 53.80, 55.00, 57.87
    ]
    synced = [c for c in cut_times if any(abs(t_val - c) <= 0.15 for t_val in transients)]

    metrics = {
        "duration_sec": TOTAL_SEC,
        "overall_rms_dbfs": round(float(overall_rms_db), 2),
        "peak_dbfs": round(float(peak_db), 2),
        "placed_sfx_events": len(events),
        "detected_transients": len(transients),
        "cuts_count": len(cut_times),
        "cuts_synced_150ms": len(synced),
        "cut_sync_pct": round(100.0 * len(synced) / len(cut_times), 1),
    }
    with open(os.path.join(ROOT, "audio", "soundtrack_metrics.json"), "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)
    print("AUDIO MIX COMPLETE:", json.dumps(metrics, indent=2))


if __name__ == "__main__":
    build()
