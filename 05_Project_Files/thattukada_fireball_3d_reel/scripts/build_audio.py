import json
import os
import subprocess
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import binary_closing

ROOT = r"d:\vid editting\05_Project_Files\thattukada_fireball_3d_reel"
UP_MP3 = os.path.join(ROOT, "audio", "uploaded", "vo_raw.mp3")
COOKER_M4A = r"C:\Users\Acer\.gemini\antigravity\brain\23dd6c0a-2e25-4059-9203-fa04c75ff627\.user_uploaded\uploaded_media_1796329963214.m4a"
COOKER_WAV = os.path.join(ROOT, "audio", "sfx", "user_cooker_whistle.wav")
VO_WAV = os.path.join(ROOT, "audio", "uploaded", "vo_48k.wav")
SFX_DIR = os.path.join(ROOT, "audio", "sfx")
OUT_WAV = os.path.join(ROOT, "public", "soundtrack.wav")
OUT_TIMELINE = os.path.join(ROOT, "audio", "vo_timeline.json")

os.makedirs(SFX_DIR, exist_ok=True)
SR = 48000
FPS = 60
TOTAL_SEC = 113.00
TOTAL_FRAMES = int(round(TOTAL_SEC * FPS))  # 6780 frames (incl. Follow My Page end card)
N_SAMPLES = int(round(TOTAL_SEC * SR))

# Exact 45 speech islands mapped 1:1 to caption chunks (1-3 words max) + speaker for mouth-sync!
# Format: (island_idx, beat, speaker, caption_chunks)
SEG_MAP = [
    (0,  1, "narrator", ["ആളിക്കത്തുന്ന", "എണ്ണച്ചട്ടിക്ക് മുകളിലേക്ക്", "ഉണ്ണി ഒരു", "ദോശക്കല്ല് വലിച്ചിട്ട്", "ഷാജിയോട് പറഞ്ഞു"]),
    (1,  1, "narrator", ["ഉണ്ണി:"]),
    (2,  1, "unni",     ["\"ഇനി സമാധാനത്തോടെ", "ചായ കുടിക്കാം!\""]),
    (3,  1, "narrator", ["ഷാജി ചട്ടിയിലേക്ക്", "നോക്കി ചിരിച്ചു..."]),
    (4,  1, "shaji",    ["\"സമാധാനമോ?\""]),
    (5,  1, "shaji",    ["\"നിന്റെ കടയുടെ", "ആത്മാവിന് നിത്യശാന്തി!\""]),
    (6,  2, "narrator", ["പുക കണ്ട് പേടിച്ച", "Customers എല്ലാം", "കസേരയും വിട്ട്", "റോഡിലേക്ക് ഓടി."]),
    (7,  2, "narrator", ["അതുകൊണ്ട് ഷാജി", "ഉണ്ണിക്കൊരു", "വെല്ലുവിളി കൊടുത്തു."]),
    (8,  2, "narrator", ["അടുത്ത അരമണിക്കൂറിൽ", "കച്ചവടം നടന്നില്ലെങ്കിൽ,"]),
    (9,  2, "narrator", ["ഉണ്ണിയുടെ തട്ടുകടയും", "ഷാജിക്ക് സ്വന്തം!"]),
    (10, 2, "narrator", ["ഷാജി പുച്ഛത്തോടെ", "ഒരു കുഞ്ഞൻ", "വെള്ളക്കുപ്പി", "എറിഞ്ഞുകൊടുത്തു..."]),
    (11, 2, "shaji",    ["\"പിടിച്ചോ മണ്ടാ,\""]),
    (12, 2, "shaji",    ["\"തീ അണയ്ക്കാൻ!\""]),
    (13, 2, "narrator", ["പക്ഷേ ഉണ്ണി", "ആ കുപ്പി തൊട്ടില്ല."]),
    (14, 2, "narrator", ["പകരം Gas ഓഫ് ചെയ്ത്", "Counter തുടച്ചു."]),
    (15, 2, "narrator", ["അപ്പുറത്ത് ഷാജിയുടെ", "കടയിൽ തീ ആളി", "പഴംപൊരി പൊങ്ങി!"]),
    (16, 2, "narrator", ["ആൾക്കാർ മുഴുവൻ", "ഷാജിയുടെ മുന്നിൽ", "ആർത്തുവിളിച്ചു..."]),
    (17, 2, "crowd",    ["\"ഷാജി മാസ്സ്!\""]),
    (18, 2, "narrator", ["ഉണ്ണിയുടെ മൂടിയ", "ചട്ടിക്ക് മുന്നിൽ ആരുമില്ല."]),
    (19, 2, "narrator", ["അവൻ കൂളായി", "Meter Chaya അടിക്കുന്നു."]),
    (20, 2, "narrator", ["കച്ചവടം പൊളിഞ്ഞെന്ന്", "ഉറപ്പിച്ച ഷാജി"]),
    (21, 2, "narrator", ["ഒരു CLOSED Board", "വലിച്ചെടുത്തു നീട്ടി..."]),
    (22, 2, "shaji",    ["\"അനിയാ,\""]),
    (23, 2, "shaji",    ["\"Board-ൽ Spelling", "എഴുതട്ടെ?\""]),
    (24, 2, "narrator", ["ഉണ്ണിയുടെ ശാന്തമായ", "ചട്ടിയിലേക്ക് ചൂണ്ടി"]),
    (25, 2, "narrator", ["തോർത്ത് വീശിക്കൊണ്ട്", "ഷാജി കൂവി:"]),
    (26, 2, "shaji",    ["\"നോക്കിക്കോ മച്ചാന്മാരെ,", "ഇവന്റെ ചട്ടിയും ഉറങ്ങി!\""]),
    (27, 2, "narrator", ["പക്ഷേ ചിരിച്ച്", "തോർത്ത് വീശുന്ന തിരക്കിൽ", "സ്വന്തം ചട്ടിയിലെ തീ", "ഷാജി കണ്ടതേയില്ല!"]),
    (28, 3, "narrator", ["അപ്പോൾ,"]),
    (29, 3, "narrator", ["കത്തുന്ന Oil-ൽ", "Water ഒഴിച്ചാൽ", "എന്തു പറ്റും?"]),
    (30, 3, "narrator", ["വെളിച്ചെണ്ണ Oil-ന്റെ", "Density 0.92,"]),
    (31, 3, "narrator", ["Water 1.0!"]),
    (32, 3, "narrator", ["വെള്ളം നേരെ", "അടിയിലെ 300°C", "ചൂടിലേക്ക് താഴും."]),
    (33, 3, "narrator", ["Pressure Cooker", "പൊട്ടുന്ന പോലെ..."]),
    (34, 3, "narrator", ["ഒറ്റ സെക്കൻഡിൽ", "1,700x Steam ആയി", "പൊട്ടിത്തെറിച്ച്"]),
    (35, 3, "narrator", ["തീഗോളമായി Oxygen-ലേക്ക്", "ചീറ്റും!"]),
    (36, 3, "narrator", ["ഉണ്ണിയുടെ ദോശക്കല്ല്", "Oxygen മൊത്തം", "Cut ചെയ്തിരുന്നു."]),
    (37, 4, "narrator", ["സ്വന്തം തീ കണ്ട", "ഷാജി അലറി:"]),
    (38, 4, "shaji",    ["\"മാറ്!\""]),
    (39, 4, "shaji",    ["\"ഞാൻ കാണിച്ചു തരാം!\""]),
    (40, 4, "narrator", ["ഷാജി നീല Bucket", "വെള്ളം ചട്ടിയിലേക്ക്", "കമിഴ്ത്തി..."]),
    (41, 4, "narrator", ["20 അടി തീഗോളം", "ഷാജിയുടെ കട", "മൊത്തം വിഴുങ്ങി!"]),
    (42, 4, "narrator", ["കരിപുരണ്ട് ഷാജി", "ഞെട്ടി നിന്നപ്പോൾ"]),
    (43, 4, "narrator", ["ഉണ്ണി ദോശക്കല്ല് പൊക്കി", "ഒരു പഴംപൊരി കടിച്ചു."]),
    (44, 4, "unni",     ["\"ഇതാണ് സമാധാനം.\""]),
]

SFX_SPECS = [
    ("pan_sizzle.wav", "pan/sizzle", 0, 8.0),
    ("water_sizzle.wav", "water/sizzle", 0, 4.0),
    ("whoosh_fast_0.wav", "whoosh/fast", 0, None),
    ("whoosh_fast_1.wav", "whoosh/fast", 1, None),
    ("whoosh_soft_0.wav", "whoosh/soft", 0, None),
    ("whoosh_deep.wav", "whoosh/deep", 0, None),
    ("swoosh_in.wav", "swoosh/in", 0, None),
    ("swoosh_out.wav", "swoosh/out", 0, None),
    ("laugh_person.wav", "laugh/person", 0, None),
    ("laugh_crowd.wav", "laugh/crowd", 0, None),
    ("clap_group.wav", "clap/group", 0, None),
    ("hit_wood_0.wav", "hit/wood", 0, None),
    ("tock_wood_0.wav", "tock/wood", 0, None),
    ("step_stone_0.wav", "step/stone", 0, None),
    ("switch_ind.wav", "switch/industrial", 0, None),
    ("shine_match.wav", "shine/match", 0, None),
    ("kettle_whistle.wav", "kettle/whistle", 0, 1.8),
    ("boom_deep.wav", "boom/deep", 0, None),
    ("boom_short.wav", "boom/short", 0, None),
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
        api.make(**kwargs)


def load_sfx(fname):
    x, sr = sf.read(os.path.join(SFX_DIR, fname), dtype="float32")
    if x.ndim > 1:
        x = np.mean(x, axis=1)
    if sr != SR:
        x = signal.resample(x, int(round(len(x) * SR / sr))).astype(np.float32)
    return x / (np.max(np.abs(x)) + 1e-9)


def add_sfx(buf, clip, start_s, gain_db, max_dur_s=None):
    if max_dur_s is not None and len(clip) > int(max_dur_s * SR):
        clip = clip[: int(max_dur_s * SR)].copy()
        n_fo = min(len(clip), int(0.05 * SR))
        if n_fo > 0:
            clip[-n_fo:] *= np.linspace(1.0, 0.0, n_fo, dtype=np.float32)
    n_fi = min(len(clip), int(0.004 * SR))
    if n_fi > 0:
        clip[:n_fi] *= np.linspace(0.0, 1.0, n_fi, dtype=np.float32)
    idx = int(round(start_s * SR))
    if idx < 0 or idx >= len(buf):
        return
    end = min(len(buf), idx + len(clip))
    buf[idx:end] += clip[: end - idx] * (10.0 ** (gain_db / 20.0))


def detect_islands(x, sr):
    hop = int(sr * 0.02)
    rms = np.array([np.sqrt(np.mean(x[i : i + hop] ** 2)) for i in range(0, len(x) - hop, hop)])
    db = 20.0 * np.log10(rms + 1e-9)
    sp = db > -36.0
    segs = []
    ins = False
    s0 = 0
    sr_cnt = 0
    for i, v in enumerate(sp):
        if v:
            if not ins:
                ins = True
                s0 = i
            sr_cnt = 0
        else:
            if ins:
                sr_cnt += 1
                if sr_cnt >= 10:
                    if (i - sr_cnt) - s0 >= 4:
                        segs.append((round(s0 * 0.02, 3), round((i - sr_cnt) * 0.02, 3)))
                    ins = False
                    sr_cnt = 0
    if ins:
        segs.append((round(s0 * 0.02, 3), round(len(sp) * 0.02, 3)))
    assert len(segs) == len(SEG_MAP), f"Expected {len(SEG_MAP)} islands, got {len(segs)}"
    return segs


def chunk_weights(chunks):
    ws = []
    for c in chunks:
        chars = len(c.replace(" ", "").replace('"', ""))
        extra = 2.0 if any(p in c for p in [",", ".", "!", "?", ";"]) else 0.0
        ws.append(max(3.0, chars + extra))
    tot = sum(ws)
    return [w / tot for w in ws]


def make_music():
    m = np.zeros(N_SAMPLES, dtype=np.float32)
    beat_dt = 60.0 / 114.0

    # Phase 2: Playful street-comedy pizzicato/marimba (14.6s -> 70.5s)
    notes = [293.66, 349.23, 440.00, 392.00, 329.63, 261.63, 293.66, 440.00]
    bt = 14.6
    step = 0
    while bt < 70.4:
        idx = int(bt * SR)
        if step % 2 == 0 or step % 4 == 3:
            f0 = notes[(step // 2) % len(notes)]
            dur = 0.26
            n = int(dur * SR)
            tt = np.arange(n, dtype=np.float32) / SR
            env = np.exp(-tt * 12.0) * (1.0 - np.exp(-tt * 180.0))
            note = (0.72 * np.sin(2 * np.pi * f0 * tt) + 0.2 * np.sin(2 * np.pi * 2 * f0 * tt)) * env * 0.040
            if step % 4 == 0:
                note += np.sin(2 * np.pi * 73.42 * tt) * np.exp(-tt * 9.0) * 0.055
            end = min(N_SAMPLES, idx + n)
            m[idx:end] += note[: end - idx]
        if step % 2 == 1:
            n_t = int(0.05 * SR)
            ttt = np.arange(n_t, dtype=np.float32) / SR
            rim = np.sin(2 * np.pi * 640.0 * ttt) * np.exp(-ttt * 85.0) * 0.025
            e2 = min(N_SAMPLES, idx + n_t)
            m[idx:e2] += rim[: e2 - idx]
        bt += beat_dt * 0.5
        step += 1

    # Phase 3: Driving X-ray tension pulse (70.7s -> 99.8s, stops dead right before bucket blast)
    bt = 70.7
    step = 0
    while bt < 99.6:
        roots = [73.42, 73.42, 65.41, 58.27]
        f0 = roots[(step // 4) % len(roots)]
        n = int(0.32 * SR)
        tt = np.arange(n, dtype=np.float32) / SR
        env = np.exp(-tt * 9.5) * (1.0 - np.exp(-tt * 140.0))
        pluck = (0.75 * np.sin(2 * np.pi * f0 * tt) + 0.25 * np.sin(2 * np.pi * 2 * f0 * tt)) * env
        ramp = min(1.0, (bt - 70.7) / 4.0) * 0.13
        idx = int(bt * SR)
        end = min(N_SAMPLES, idx + n)
        m[idx:end] += pluck[: end - idx] * ramp
        bt += beat_dt * 0.5
        step += 1

    # Phase 4: Warm ironic single-chord sustain after blast (104.2s -> 110.2s)
    i0 = int(104.2 * SR)
    i1 = int(110.2 * SR)
    tt = np.arange(i1 - i0, dtype=np.float32) / SR
    pad_env = np.minimum(1.0, tt / 0.6) * np.maximum(0.0, 1.0 - np.maximum(0.0, tt - 4.8) / 1.1)
    pad = (0.5 * np.sin(2 * np.pi * 146.83 * tt) + 0.3 * np.sin(2 * np.pi * 220.0 * tt) + 0.2 * np.sin(2 * np.pi * 293.66 * tt)) * pad_env * 0.045
    m[i0:i1] += pad
    return m


def main():
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", UP_MP3, "-ac", "1", "-ar", str(SR), VO_WAV], check=True)
    # Extract the user's real pressure cooker whistle peak (5.1s -> 7.8s of uploaded_media_1796329963214.m4a)
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-ss", "5.10", "-t", "2.60", "-i", COOKER_M4A, "-ac", "1", "-ar", str(SR), COOKER_WAV],
        check=True,
    )
    vo, sr = sf.read(VO_WAV, dtype="float32")
    if vo.ndim > 1:
        vo = np.mean(vo, axis=1)

    islands = detect_islands(vo, sr)

    # Normalize VO gently to ~ -13.5 dBFS active speech so overall mix hits ~ -20 dBFS
    active_mask = np.abs(vo) > 0.015
    cur_rms = np.sqrt(np.mean(vo[active_mask] ** 2))
    target_rms = 10.0 ** (-13.5 / 20.0)
    vo_norm = vo * (target_rms / max(cur_rms, 1e-6))

    # Build 60fps mouth-open envelope
    hop_f = int(SR / FPS)
    env = []
    for f in range(TOTAL_FRAMES):
        s = f * hop_f
        e = min(len(vo_norm), s + hop_f)
        if e <= s:
            env.append(0.0)
        else:
            r = float(np.sqrt(np.mean(vo_norm[s:e] ** 2)))
            env.append(round(min(1.0, max(0.0, (r - 0.015) * 6.5)), 3))

    # Build captions & speaker windows
    captions = []
    speaker_windows = {"unni": [], "shaji": [], "crowd": []}
    for idx, beat, spk, chunks in SEG_MAP:
        s_t, e_t = islands[idx]
        a_f = int(round(s_t * FPS))
        b_f = int(round(e_t * FPS))
        if spk in speaker_windows:
            speaker_windows[spk].append([a_f, b_f])
        ws = chunk_weights(chunks)
        cur = s_t
        dur = e_t - s_t
        for ci, (ch, w) in enumerate(zip(chunks, ws)):
            nxt = e_t if ci == len(chunks) - 1 else cur + dur * w
            captions.append({
                "a": int(round(cur * FPS)),
                "b": max(int(round(cur * FPS)) + 4, int(round(nxt * FPS))),
                "text": ch,
                "speaker": spk,
                "beat": beat,
            })
            cur = nxt

    with open(OUT_TIMELINE, "w", encoding="utf-8") as f:
        json.dump({
            "fps": FPS,
            "duration_sec": TOTAL_SEC,
            "total_frames": TOTAL_FRAMES,
            "islands": islands,
            "speaker_windows": speaker_windows,
            "captions": captions,
            "mouth_envelope": env,
        }, f, ensure_ascii=False)

    # Mix VO + earshot SFX + 4-phase score
    ensure_sfx()
    mix = np.zeros(N_SAMPLES, dtype=np.float32)
    mix[: min(N_SAMPLES, len(vo_norm))] += vo_norm[:N_SAMPLES]
    mix += make_music()

    sfx_cache = {fn: load_sfx(fn) for fn, *_ in SFX_SPECS}
    # Beat 1: Fire crackle + tawa slam + Shaji laugh
    add_sfx(mix, sfx_cache["pan_sizzle.wav"], 0.05, -16.0, 4.5)
    add_sfx(mix, sfx_cache["hit_wood_0.wav"], 2.35, -13.0)  # dossakallu slam
    add_sfx(mix, sfx_cache["cup_set.wav"], 6.30, -14.0)     # chaya glass
    add_sfx(mix, sfx_cache["laugh_person.wav"], 9.10, -15.0, 1.4)
    # Beat 2: Wipes, bottle toss, gas click, sizzling pan, crowd cheer, board pull
    add_sfx(mix, sfx_cache["whoosh_fast_0.wav"], 14.55, -13.0)  # wipe #1
    add_sfx(mix, sfx_cache["step_stone_0.wav"], 15.80, -15.0)
    add_sfx(mix, sfx_cache["swoosh_in.wav"], 27.60, -14.0)     # water bottle toss
    add_sfx(mix, sfx_cache["tock_wood_0.wav"], 28.40, -13.0)
    add_sfx(mix, sfx_cache["whoosh_fast_1.wav"], 31.85, -13.0)  # wipe #2 (bananas)
    add_sfx(mix, sfx_cache["switch_ind.wav"], 34.40, -13.0)    # gas knob off
    add_sfx(mix, sfx_cache["pan_sizzle.wav"], 36.80, -14.0, 5.5)
    add_sfx(mix, sfx_cache["clap_group.wav"], 42.40, -14.0, 2.2)
    add_sfx(mix, sfx_cache["laugh_crowd.wav"], 43.30, -15.0, 1.8)
    add_sfx(mix, sfx_cache["whoosh_soft_0.wav"], 44.60, -14.0)
    add_sfx(mix, sfx_cache["whoosh_fast_0.wav"], 49.65, -13.0)  # wipe #3 (display rack)
    add_sfx(mix, sfx_cache["thump_soft.wav"], 52.80, -13.0)    # CLOSED board snap
    add_sfx(mix, sfx_cache["shine_match.wav"], 68.20, -12.0)   # sneaky flame ignites behind Shaji
    # Beat 3: X-ray dive + user's REAL uploaded pressure cooker whistle + steam whoosh
    add_sfx(mix, sfx_cache["whoosh_deep.wav"], 71.15, -11.0)   # pan X-ray dive
    user_cooker = load_sfx("user_cooker_whistle.wav")
    add_sfx(mix, user_cooker, 82.15, -8.5, 2.20)                # Real uploaded cooker hiss + whistle!
    add_sfx(mix, sfx_cache["swoosh_out.wav"], 84.10, -11.0)     # 1700x steam expansion
    add_sfx(mix, sfx_cache["pan_sizzle.wav"], 90.20, -18.0, 2.5)
    # Beat 4: Bucket dump -> 20ft fireball -> cold pazhampori bite!
    add_sfx(mix, sfx_cache["whoosh_fast_1.wav"], 93.45, -12.0)
    add_sfx(mix, sfx_cache["water_sizzle.wav"], 99.80, -10.0, 2.5)
    add_sfx(mix, sfx_cache["boom_deep.wav"], 100.75, -5.0)     # 20ft fireball BOOM!
    add_sfx(mix, sfx_cache["boom_short.wav"], 101.20, -8.0)
    add_sfx(mix, sfx_cache["tock_wood_0.wav"], 107.65, -12.0)  # crispy pazhampori bite

    # Soft limiter to keep peak safe (~ -9 dBFS) without crushing VO
    pk = np.max(np.abs(mix))
    if pk > 0.38:
        mix = np.tanh(mix * (0.36 / pk) * 1.4) / np.tanh(1.4) * 0.36
    sf.write(OUT_WAV, mix, SR, subtype="PCM_16")
    rms_db = 20 * np.log10(np.sqrt(np.mean(mix ** 2)) + 1e-9)
    pk_db = 20 * np.log10(np.max(np.abs(mix)) + 1e-9)
    print(f"Built soundtrack.wav ({TOTAL_SEC}s, {TOTAL_FRAMES}f @ {FPS}fps) | Mean: {rms_db:.1f} dBFS | Peak: {pk_db:.1f} dBFS | Captions: {len(captions)}")


if __name__ == "__main__":
    main()
