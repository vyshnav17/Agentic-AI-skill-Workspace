import json
import os
import subprocess
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import binary_closing

ROOT = r"d:\vid editting\05_Project_Files\nalukettu_3d_reel"
UP_DIR = os.path.join(ROOT, "audio", "uploaded")
SFX_DIR = os.path.join(ROOT, "audio", "sfx")
SR = 48000
TOTAL_SEC = 65.00
N_SAMPLES = int(round(TOTAL_SEC * SR))

# Exact 36 speech bursts mapped to the 11 sentences & 1-3 word caption chunks!
# Each entry: (seg_idx, sentence_id, beat, caption_chunks, extra_pause_after_s)
SEG_MAP = [
    # s01_hook (0..1)
    (0,  "s01_hook",     1, ["അയാൾ സ്വന്തം", "പുതിയ വീടിന്റെ", "നടുവിലെ മേൽക്കൂര", "മുഴുവൻ വെട്ടിത്തുറന്ന്..."], 0.06),
    (1,  "s01_hook",     1, ["നടുമുറ്റത്ത് ഒരു", "വലിയ ഓട്ടയിട്ടു!"], 0.14),
    # s02_rival (2..5)
    (2,  "s02_rival",    2, ["നോക്ക് മച്ചാനെ,"], 0.05),
    (3,  "s02_rival",    2, ["തൊട്ടപ്പുറത്തൊരു", "Modern Contractor", "നാല് AC-യും വെച്ച്"], 0.06),
    (4,  "s02_rival",    2, ["തിളങ്ങുന്ന വെളുത്ത", "Concrete വീട്"], 0.03),
    (5,  "s02_rival",    2, ["പണിയുവാ."], 0.14),
    # s03_laugh (6..8)
    (6,  "s03_laugh",    2, ["വെയിലും മഴയും", "വീടിനകത്തോട്ട് വീഴുന്ന", "ഈ ഓട്ട കണ്ടിട്ട്", "അയാൾ പൊട്ടിച്ചിരിച്ചു..."], 0.08),
    (7,  "s03_laugh",    2, ["\"എടാ അണ്ണാ,"], 0.04),
    (8,  "s03_laugh",    2, ["അകത്ത് മീൻ", "വളർത്താനാണോ?\""], 0.16),
    # s04_ashari (9..11)
    (9,  "s04_ashari",   2, ["പക്ഷേ"], 0.03),
    (10, "s04_ashari",   2, ["ആശാരി ഒന്നും", "മിണ്ടിയില്ല."], 0.06),
    (11, "s04_ashari",   2, ["കട്ടിയുള്ള ചുവന്ന", "വെട്ടുകല്ലും ഓടും", "തടിയും വെച്ച്", "പണി തീർത്തു."], 0.14),
    # s05_win (12..14)
    (12, "s05_win",      2, ["ആദ്യം കയറിത്താമസിച്ചത്", "Contractor ആണ്."], 0.08),
    (13, "s05_win",      2, ["പുറത്ത് നല്ല", "പൊരിവെയിലാണെങ്കിലും,"], 0.06),
    (14, "s05_win",      2, ["കട്ടി Glass", "ജനലിലൂടെ നോക്കിയാൽ", "അകത്ത് മഞ്ഞുപോലെ", "തണുപ്പ്!"], 0.12),
    # s06_clap (15..19)
    (15, "s06_clap",     2, ["\"ഇതാണ് മോനേ", "Modern Technology!\""], 0.06),
    (16, "s06_clap",     2, ["\"Current Bill ഒക്കെ", "ഞാൻ നോക്കിക്കോളാം\""], 0.06),
    (17, "s06_clap",     2, ["എന്ന് പറഞ്ഞ്", "നാട്ടുകാർ മുഴുവൻ", "കൈയടിച്ചു."], 0.08),
    (18, "s06_clap",     2, ["പാവം ആശാരിയുടെ", "വീട് കണ്ട്"], 0.04),
    (19, "s06_clap",     2, ["എല്ലാവരും ചിരിച്ചു."], 0.16),
    # s07_april (20..21)
    (20, "s07_april",    3, ["പക്ഷേ"], 0.04),
    (21, "s07_april",    3, ["ഏപ്രിൽ മാസം", "കത്തിക്കയറുന്ന", "ഉച്ചവെയിൽ വന്നു."], 0.12),
    # s08_car (22..24)
    (22, "s08_car",      3, ["സംഭവം എന്താണെന്നുവെച്ചാൽ,"], 0.06),
    (23, "s08_car",      3, ["വെയിലത്ത് നിർത്തിയിട്ട", "കാറിനുള്ളിലെ പോലെ"], 0.06),
    (24, "s08_car",      3, ["ആ വെളുത്ത", "Concrete Slab", "Heat മുഴുവൻ", "വലിച്ചെടുത്ത് അകത്തോട്ട്", "ഇറക്കിത്തുടങ്ങി."], 0.14),
    # s09_chimney (25..29)
    (25, "s09_chimney",  3, ["നോക്കിക്കോ,"], 0.05),
    (26, "s09_chimney",  3, ["ആശാരിയുടെ വീട്ടിൽ", "വേറൊരു മാജിക് നടന്നു."], 0.06),
    (27, "s09_chimney",  3, ["കട്ടിയുള്ള വെട്ടുകല്ലും", "മരത്തട്ടും ചൂടിനെ", "തടഞ്ഞു;"], 0.08),
    (28, "s09_chimney",  3, ["ചൂടായ വായു", "നടുമുറ്റത്തെ ഓട്ടയിലൂടെ", "Chimney പോലെ", "പുറത്തേക്ക് പോയി,"], 0.08),
    (29, "s09_chimney",  3, ["തണുത്ത കാറ്റ്", "വരാന്തയിലൂടെ അകത്തേക്കും", "കയറി."], 0.18),
    # s10_powercut (30..32) -> MUST START RIGHT ON BGM DROP AT ~52.4s!
    (30, "s10_powercut", 4, ["ഏറ്റവും ചൂടുള്ള", "ആ ഉച്ചയ്ക്ക്,"], 0.08),
    (31, "s10_powercut", 4, ["പെട്ടെന്ന് Current പോയി!"], 0.08),
    (32, "s10_powercut", 4, ["നാല് AC-യും", "ശബ്ദമില്ലാതെ നിന്നു."], 0.14),
    # s11_payoff (33..35)
    (33, "s11_payoff",   4, ["Concrete വീട് ഒരു", "Pressure Cooker പോലെ", "തിളച്ചപ്പോൾ..."], 0.10),
    (34, "s11_payoff",   4, ["ആശാരി നടുമുറ്റത്ത്", "ചൂട് ചായ ഊതിക്കുടിച്ച്..."], 0.08),
    (35, "s11_payoff",   4, ["ഇളംകാറ്റ് കൊണ്ടിരുന്നു."], 0.35),
]


def detect_speech_segments(wav_path):
    x, sr = sf.read(wav_path, dtype="float32")
    if x.ndim > 1:
        x = np.mean(x, axis=1)
    hop = int(sr * 0.02)
    rms = np.array([np.sqrt(np.mean(x[i : i + hop] ** 2)) for i in range(0, len(x) - hop, hop)])
    db = 20.0 * np.log10(rms + 1e-9)
    speech = db > -38.0
    speech_s = binary_closing(speech, structure=np.ones(8))
    segs = []
    in_s = False
    s0 = 0
    for i, v in enumerate(speech_s):
        if v and not in_s:
            in_s = True
            s0 = i
        elif not v and in_s:
            in_s = False
            segs.append((s0 * 0.02, i * 0.02))
    if in_s:
        segs.append((s0 * 0.02, len(speech_s) * 0.02))
    assert len(segs) == 36, f"Expected 36 segments, got {len(segs)}"
    return x, sr, segs


def chunk_weights(chunks):
    ws = []
    for c in chunks:
        chars = len(c.replace(" ", "").replace('"', ""))
        extra = 2.0 if any(p in c for p in [",", ".", "!", "?", ";"]) else 0.0
        ws.append(max(3.0, chars + extra))
    tot = sum(ws)
    return [w / tot for w in ws]


def tempo_segment(raw_seg, sr, tempo, idx):
    if abs(tempo - 1.0) < 0.01:
        return raw_seg
    in_p = os.path.join(UP_DIR, f"_seg_in_{idx}.wav")
    out_p = os.path.join(UP_DIR, f"_seg_out_{idx}.wav")
    sf.write(in_p, raw_seg, sr)
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", in_p, "-filter:a", f"atempo={tempo:.4f}", "-ar", str(sr), "-ac", "1", out_p],
        check=True,
    )
    y, _ = sf.read(out_p, dtype="float32")
    os.remove(in_p)
    os.remove(out_p)
    return y


def load_sfx(fname):
    path = os.path.join(SFX_DIR, fname)
    x, sr = sf.read(path, dtype="float32")
    if x.ndim > 1:
        x = np.mean(x, axis=1)
    if sr != SR:
        x = signal.resample(x, int(round(len(x) * SR / sr))).astype(np.float32)
    return x / (np.max(np.abs(x)) + 1e-9)


def add_sfx(buf, clip, start_s, gain_db, max_dur_s=None):
    if max_dur_s is not None and len(clip) > int(max_dur_s * SR):
        clip = clip[: int(max_dur_s * SR)].copy()
        n_fo = min(len(clip), int(0.04 * SR))
        if n_fo > 0:
            clip[-n_fo:] *= np.linspace(1.0, 0.0, n_fo, dtype=np.float32)
    n_fi = min(len(clip), int(0.003 * SR))
    if n_fi > 0:
        clip[:n_fi] *= np.linspace(0.0, 1.0, n_fi, dtype=np.float32)
    idx = int(round(start_s * SR))
    if idx < 0 or idx >= len(buf):
        return
    end = min(len(buf), idx + len(clip))
    buf[idx:end] += clip[: end - idx] * (10.0 ** (gain_db / 20.0))


def main():
    vo_raw, sr, segs = detect_speech_segments(os.path.join(UP_DIR, "vo_48k.wav"))

    # Compute exact tempo for pre-powercut (segs 0..29 -> target 52.35s)
    # and post-powercut (segs 30..35 -> target 52.45s .. 61.60s, leaving 61.60..64.00s for Follow CTA!)
    pre_segs = [e for e in SEG_MAP if e[0] <= 29]
    post_segs = [e for e in SEG_MAP if e[0] >= 30]

    def raw_dur_of(entries):
        d_speech = sum((segs[e[0]][1] - segs[e[0]][0]) for e in entries)
        d_pauses = sum(e[4] for e in entries)
        return d_speech, d_pauses

    pre_sp, pre_pa = raw_dur_of(pre_segs)
    pre_target_sp = 52.30 - pre_pa
    pre_tempo = pre_sp / pre_target_sp

    post_sp, post_pa = raw_dur_of(post_segs)
    post_target_sp = (63.15 - 52.45) - post_pa
    post_tempo = post_sp / post_target_sp

    print(f"Pre-powercut tempo: {pre_tempo:.3f}x | Post-powercut tempo: {post_tempo:.3f}x")

    vo_buf = np.zeros(N_SAMPLES, dtype=np.float32)
    captions = []
    sentences = {}
    t_cur = 0.0
    # Slight scale if raw segments sum slightly over 52.30 due to 55ms padding
    pad_est = 30 * 0.055 / pre_tempo
    pre_tempo = (pre_sp + 30 * 0.055) / (52.30 - pre_pa)
    post_tempo = (post_sp + 6 * 0.055) / (63.15 - 52.45 - post_pa)
    print(f"Padding-adjusted tempos -> Pre: {pre_tempo:.3f}x | Post: {post_tempo:.3f}x")

    for seg_idx, sid, beat, chunks, pause in SEG_MAP:
        if seg_idx == 30:
            t_cur = max(t_cur, 52.45)
        a0, b0 = segs[seg_idx]
        pad_a = max(0.0, a0 - 0.025)
        pad_b = min(len(vo_raw) / sr, b0 + 0.03)
        chunk_wav = vo_raw[int(pad_a * sr) : int(pad_b * sr)].copy()
        # Smooth 15ms edges
        n_ed = min(len(chunk_wav) // 4, int(0.015 * sr))
        if n_ed > 0:
            chunk_wav[:n_ed] *= np.linspace(0, 1, n_ed, dtype=np.float32)
            chunk_wav[-n_ed:] *= np.linspace(1, 0, n_ed, dtype=np.float32)

        tempo = pre_tempo if seg_idx <= 29 else post_tempo
        paced = tempo_segment(chunk_wav, sr, tempo, seg_idx)
        dur = len(paced) / sr

        idx = int(round(t_cur * SR))
        end = min(N_SAMPLES, idx + len(paced))
        vo_buf[idx:end] += paced[: end - idx]

        if sid not in sentences:
            sentences[sid] = {"id": sid, "beat": beat, "start": round(t_cur, 3), "end": round(t_cur + dur, 3)}
        else:
            sentences[sid]["end"] = round(t_cur + dur, 3)

        # Allocate 1-3 word captions strictly inside [t_cur, t_cur + dur]
        w_fracs = chunk_weights(chunks)
        ct = t_cur
        for ch, wf in zip(chunks, w_fracs):
            cd = dur * wf
            captions.append({
                "a": int(round(ct * 30)),
                "b": int(round((ct + cd) * 30)),
                "start": round(ct, 3),
                "end": round(ct + cd, 3),
                "text": ch,
                "beat": beat,
            })
            ct += cd

        t_cur += dur + pause

    # Contiguous caption frames inside sentences
    for i in range(len(captions) - 1):
        if captions[i]["b"] < captions[i + 1]["a"] and (captions[i + 1]["a"] - captions[i]["b"]) <= 3:
            captions[i]["b"] = captions[i + 1]["a"]

    print("\n--- LOCKED UPLOADED VO SENTENCE TIMINGS ---")
    for s in sentences.values():
        s["start_frame"] = int(round(s["start"] * 30))
        s["end_frame"] = int(round(s["end"] * 30))
        print(f"B{s['beat']} {s['id']:13s}: {s['start']:5.2f}s - {s['end']:5.2f}s (f={s['start_frame']:4d}-{s['end_frame']:4d})")
    print(f"VO Ends at: {captions[-1]['end']:.2f}s (f={captions[-1]['b']}) -> CTA window: f={captions[-1]['b']}..1920")

    # High-pass VO at 85Hz + gentle 3kHz presence
    sos_hp = signal.butter(2, 85, btype="high", fs=SR, output="sos")
    vo_clean = signal.sosfilt(sos_hp, vo_buf).astype(np.float32)
    vo_rms = np.sqrt(np.mean(vo_clean[np.abs(vo_clean) > 0.005] ** 2))
    vo_clean *= 10.0 ** (-19.8 / 20.0) / (vo_rms + 1e-9)

    # Load uploaded BGM (64.00s)
    bgm_raw, bsr = sf.read(os.path.join(UP_DIR, "uploaded_media_1_1796301411767.wav"), dtype="float32")
    if bgm_raw.ndim > 1:
        bgm_raw = np.mean(bgm_raw, axis=1)
    if bsr != SR:
        bgm_raw = signal.resample(bgm_raw, int(round(len(bgm_raw) * SR / bsr))).astype(np.float32)
    bgm_buf = np.zeros(N_SAMPLES, dtype=np.float32)
    n_b = min(len(bgm_raw), N_SAMPLES)
    bgm_buf[:n_b] = bgm_raw[:n_b]

    # Mid-scoop BGM gently around 1.2kHz (-3.5 dB) so Malayalam voice formants stay crisp
    b_peq, a_peq = signal.iirpeak(1200.0 / (SR / 2), Q=1.1)
    # Subtract a fraction of bandpass for clean scoop
    bp = signal.lfilter(b_peq, a_peq, bgm_buf)
    bgm_buf = bgm_buf - 0.35 * bp

    # Smooth sidechain ducking from VO envelope!
    win_duck = int(0.08 * SR)
    vo_env = np.sqrt(np.convolve(vo_clean ** 2, np.ones(win_duck, dtype=np.float32) / win_duck, mode="same"))
    vo_active = np.clip((vo_env - 0.008) / 0.04, 0.0, 1.0)
    # Duck BGM: -11 dB when VO speaks, rising to -3.5 dB in gaps / 52.4s drop / 61.6-64.0s CTA!
    bgm_base_gain = 10.0 ** (-9.0 / 20.0)
    duck_gain = bgm_base_gain * (1.0 - 0.62 * vo_active)
    bgm_mixed = bgm_buf * duck_gain

    # Place synced earshot SFX transients matched to exact new sentence/shot boundaries!
    s_list = list(sentences.values())
    f_map = {s["id"]: s for s in s_list}
    sfx_buf = np.zeros(N_SAMPLES, dtype=np.float32)
    clips = {
        "saw_wood": load_sfx("saw_wood.wav"),
        "whoosh_fast_0": load_sfx("whoosh_fast_0.wav"),
        "whoosh_fast_1": load_sfx("whoosh_fast_1.wav"),
        "whoosh_soft_0": load_sfx("whoosh_soft_0.wav"),
        "whoosh_deep": load_sfx("whoosh_deep.wav"),
        "swoosh_in": load_sfx("swoosh_in.wav"),
        "swoosh_out": load_sfx("swoosh_out.wav"),
        "step_stone_0": load_sfx("step_stone_0.wav"),
        "step_stone_1": load_sfx("step_stone_1.wav"),
        "hit_wood_0": load_sfx("hit_wood_0.wav"),
        "clap_group": load_sfx("clap_group.wav"),
        "clap_hands_0": load_sfx("clap_hands_0.wav"),
        "tick_metal": load_sfx("tick_metal.wav"),
        "tick_key": load_sfx("tick_key.wav"),
        "shine_match": load_sfx("shine_match.wav"),
        "pan_sizzle": load_sfx("pan_sizzle.wav"),
        "swell_air": load_sfx("swell_air.wav"),
        "wind_trees": load_sfx("wind_trees.wav"),
        "switch_ind": load_sfx("switch_ind.wav"),
        "switch_elec": load_sfx("switch_elec.wav"),
        "boom_short": load_sfx("boom_short.wav"),
        "boom_deep": load_sfx("boom_deep.wav"),
        "kettle_whistle": load_sfx("kettle_whistle.wav"),
        "cup_set": load_sfx("cup_set.wav"),
        "spark": load_sfx("shine_match.wav"),
    }

    t_hook_end = f_map["s01_hook"]["end"]
    t_laugh = f_map["s03_laugh"]["start"]
    t_ashari = f_map["s04_ashari"]["start"]
    t_win = f_map["s05_win"]["start"]
    t_clap = f_map["s06_clap"]["start"]
    t_april = f_map["s07_april"]["start"]
    t_car = f_map["s08_car"]["start"]
    t_chim = f_map["s09_chimney"]["start"]
    t_pow = f_map["s10_powercut"]["start"]
    t_pay = f_map["s11_payoff"]["start"]
    t_cta = f_map["s11_payoff"]["end"]

    events = [
        (0.10, "saw_wood", -14.0, 1.3),
        (1.60, "saw_wood", -14.5, 1.2),
        (t_hook_end, "whoosh_fast_0", -9.5, 0.35),
        (t_laugh, "whoosh_soft_0", -10.0, 0.38),
        (t_ashari, "whoosh_fast_1", -9.5, 0.35),
        (t_ashari + 0.4, "step_stone_0", -13.5, 0.25),
        (t_ashari + 1.4, "step_stone_1", -13.5, 0.25),
        (t_win, "swoosh_in", -10.5, 0.40),
        (t_clap, "whoosh_fast_0", -9.5, 0.35),
        (t_clap + 1.8, "clap_group", -12.5, 0.20),
        (t_clap + 2.2, "clap_hands_0", -13.5, 0.12),
        (t_april, "whoosh_deep", -11.0, 0.70),
        (t_april + 0.2, "shine_match", -12.0, 0.30),
        (t_car, "boom_short", -10.0, 0.30),
        (t_car + 0.5, "pan_sizzle", -16.5, 1.6),
        (t_chim, "whoosh_fast_1", -9.5, 0.35),
        (t_chim + 0.3, "wind_trees", -18.5, 6.0),
        (t_chim + 2.5, "swell_air", -14.5, 2.2),
        (t_pow, "switch_ind", -7.5, 0.85),
        (t_pow + 0.02, "boom_deep", -8.0, 0.45),
        (t_pow + 1.5, "switch_elec", -10.5, 0.35),
        (t_pay, "boom_short", -9.0, 0.30),
        (t_pay + 0.2, "kettle_whistle", -14.0, 1.8),
        (t_pay + 2.4, "swoosh_out", -11.5, 0.40),
        (t_pay + 3.2, "cup_set", -12.5, 0.35),
        (t_cta, "tick_metal", -10.0, 0.25),
    ]
    for st_s, cn, gdb, md in events:
        add_sfx(sfx_buf, clips[cn], st_s, gdb, max_dur_s=md)

    mix = vo_clean + bgm_mixed + sfx_buf
    cur_rms = 20.0 * np.log10(np.sqrt(np.mean(mix ** 2)) + 1e-9)
    mix *= 10.0 ** ((-19.2 - cur_rms) / 20.0)
    tp = 10.0 ** (-9.3 / 20.0)
    mix = np.tanh(mix / tp) * tp
    final_rms = 20.0 * np.log10(np.sqrt(np.mean(mix ** 2)) + 1e-9)
    final_pk = 20.0 * np.log10(np.max(np.abs(mix)) + 1e-9)

    out_wav = os.path.join(ROOT, "public", "soundtrack.wav")
    sf.write(out_wav, mix, SR, subtype="PCM_16")

    with open(os.path.join(ROOT, "audio", "vo_timeline.json"), "w", encoding="utf-8") as f:
        json.dump(
            {
                "total_sec": TOTAL_SEC,
                "total_frames": int(round(TOTAL_SEC * 30)),
                "sentences": list(sentences.values()),
                "captions": captions,
                "cta_start_frame": captions[-1]["b"],
            },
            f,
            ensure_ascii=False,
            indent=2,
        )
    print(f"MIXED UPLOADED VO + BGM + SFX: RMS={final_rms:.2f} dBFS | Peak={final_pk:.2f} dBFS")


if __name__ == "__main__":
    main()
