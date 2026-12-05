import json
import os
import subprocess
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import binary_closing

ROOT = r"d:\vid editting\05_Project_Files\sushruta_ants_3d_reel"
AUDIO_DIR = os.path.join(ROOT, "audio")
SFX_DIR = os.path.join(AUDIO_DIR, "sfx")
MUSIC_DIR = os.path.join(AUDIO_DIR, "music")
SR = 48000
TOTAL_SEC = 65.00
N_SAMPLES = int(round(TOTAL_SEC * SR))

# Exact 44 speech bursts mapped 1-to-1 to our 10 sentences / 16 visual beats & 1-3 word caption chunks!
# (seg_idx, scene_id, beat, caption_chunks, extra_pause_after_s)
SEG_MAP = [
    # Beat 1: Hook (0..3) -> 0.00s .. ~5.4s
    (0,  "s00_hook_bite",   1, ["വയറ്റിലെ ആഴമുള്ള", "മുറിവിന്റെ വക്കുകൾ", "ചേർത്തുവെച്ച്,"], 0.05),
    (1,  "s00_hook_bite",   1, ["അയാൾ വലിയൊരു", "കറുത്ത ഉറുമ്പിനെക്കൊണ്ട്", "കടിപ്പിച്ചു..."], 0.08),
    (2,  "s01_hook_snap",   1, ["എന്നിട്ട്"], 0.04),
    (3,  "s01_hook_snap",   1, ["അതിന്റെ ഉടൽ", "നുള്ളിക്കളഞ്ഞു!"], 0.16),

    # Beat 2: Scale, Context, Rival Taunt & False Victory (4..23)
    (4,  "s02_court_laugh", 2, ["നോക്ക് മച്ചാനെ,"], 0.05),
    (5,  "s02_court_laugh", 2, ["ഏകദേശം 2,600", "വർഷം മുമ്പ്,"], 0.06),
    (6,  "s02_court_laugh", 2, ["ആചാര്യ സുശ്രുതൻ", "ചെയ്ത ഈ Surgery", "കണ്ട്"], 0.05),
    (7,  "s02_court_laugh", 2, ["കൊട്ടാരത്തിലെ ബാക്കി", "വൈദ്യന്മാർ"], 0.04),
    (8,  "s02_court_laugh", 2, ["മൊത്തം ചിരിച്ചു."], 0.12),

    (9,  "s03_no_tools",    2, ["കാരണം,"], 0.04),
    (10, "s03_no_tools",    2, ["അന്ന് മയക്കുമരുന്നില്ല,"], 0.05),
    (11, "s03_no_tools",    2, ["ആധുനിക", "ഉപകരണങ്ങളൊന്നുമില്ല;"], 0.06),
    (12, "s03_no_tools",    2, ["കട്ടിയുള്ള നൂലും", "വെങ്കല സൂചിയുമൊക്കെയാണ്", "ആകെയുള്ള സീൻ."], 0.12),

    (13, "s04_rival_taunt", 2, ["*ഹഹ!*"], 0.03),
    (14, "s04_rival_taunt", 2, ["രാജാവിന്റെയും ആളുകളുടെയും", "മുന്നിൽ സൂചിയുമായി", "നിന്ന പ്രധാന വൈദ്യൻ", "ഉറക്കെ പുച്ഛിച്ചു..."], 0.08),
    (15, "s05_taunt_cu",    2, ["\"ഭ്രാന്താണോ?"], 0.05),
    (16, "s05_taunt_cu",    2, ["ഉറുമ്പിനെ വെച്ച്", "ആരെങ്കിലും", "തുന്നൽ ഇടുമോ?\""], 0.14),

    (17, "s06_rival_win",   2, ["പുള്ളി വേഗം", "കട്ടി Thread എടുത്ത്", "തുന്നിക്കാണിച്ചു."], 0.08),
    (18, "s07_crowd_clap",  2, ["രാജാവും സഭയിലുള്ളവരും", "കയ്യടിച്ച് അയാളെ", "പ്രശംസിച്ചു."], 0.14),

    (19, "s08_sushruta_row",2, ["സുശ്രുതൻ ഇതൊന്നും", "മൈൻഡ് ചെയ്യാതെ,"], 0.05),
    (20, "s08_sushruta_row",2, ["മൺകുടത്തിൽ നിന്ന്", "ഓരോ വലിയ", "ഉറുമ്പിനെയായി എടുത്ത്", "മുറിവിൽ കടിപ്പിച്ചു;"], 0.06),
    (21, "s09_ant_row_cu",  2, ["എന്നിട്ട്"], 0.03),
    (22, "s09_ant_row_cu",  2, ["ഉടൽ മാറ്റിവെച്ച്"], 0.04),
    (23, "s09_ant_row_cu",  2, ["തലകൾ വരിവരിയായി", "Lock ചെയ്തു."], 0.14),

    # Beat 3: Wet-Leaf Analogy & Mechanical Jaw Lock X-Ray (24..36)
    (24, "s10_wet_leaf",    3, ["സംഭവം എന്താണെന്നുവെച്ചാൽ,"], 0.05),
    (25, "s10_wet_leaf",    3, ["നനഞ്ഞൊരു ഇലയിലോ", "മൃദുവായ Tissue-വിലോ", "കട്ടി Thread ഇട്ട്", "വലിച്ചാൽ,"], 0.05),
    (26, "s10_wet_leaf",    3, ["അത് നേരെ", "കീറിപ്പോകും."], 0.06),
    (27, "s10_wet_leaf",    3, ["ഉള്ളിലെ കുടലും"], 0.04),
    (28, "s10_wet_leaf",    3, ["അത്രയ്ക്ക് ലോലമാണ്."], 0.12),

    (29, "s11_xray_latch",  3, ["പക്ഷെ വലിയ", "ഉറുമ്പ് കടിക്കുമ്പോൾ,"], 0.05),
    (30, "s11_xray_latch",  3, ["അതിന്റെ താടിയെല്ലിലെ", "Mechanical Lock"], 0.04),
    (31, "s11_xray_latch",  3, ["വാതിൽ കുറ്റി", "പോലെ"], 0.03),
    (32, "s11_xray_latch",  3, ["കുടുങ്ങും!"], 0.10),

    (33, "s12_xray_atp",    3, ["ഉടൽ നുള്ളിക്കളഞ്ഞാൽ,"], 0.04),
    (34, "s12_xray_atp",    3, ["താടിയെല്ല് തുറക്കാനുള്ള", "Energy തീർന്ന്"], 0.04),
    (35, "s12_xray_atp",    3, ["തല മുറുകെ", "പിടിച്ചിരിക്കും;"], 0.08),
    (36, "s12_xray_atp",    3, ["മുറിവുണങ്ങുമ്പോൾ അത്", "താനേ വേർപെട്ടുപോകും."], 0.16),

    # Beat 4: Pressure Rip Disaster -> Stapler Morph Payoff -> Follow CTA (37..43)
    (37, "s13_pressure_rip",4, ["അങ്ങനെ അകത്ത്", "Pressure കൂടിയപ്പോൾ,"], 0.05),
    (38, "s13_pressure_rip",4, ["പ്രധാന വൈദ്യന്റെ", "കട്ടി Thread", "നനഞ്ഞ Paper പോലെ", "വലിച്ചുകീറി..."], 0.08),
    (39, "s13_pressure_rip",4, ["പണി പാളി!"], 0.14),

    (40, "s14_patient_ok",  4, ["സുശ്രുതന്റെ", "ഉറുമ്പ് ക്ലിപ്പുകൾ"], 0.04),
    (41, "s14_patient_ok",  4, ["മുറിവ് ഭദ്രമായി", "അടച്ചുപിടിച്ചു..."], 0.12),

    (42, "s15_stapler_end", 4, ["ഇന്നത്തെ Modern", "Surgical Stapler-ന്", "വഴികാട്ടിയ ആദ്യ", "ക്ലിപ്പ്..."], 0.10),
    (43, "s15_stapler_end", 4, ["അതൊരു ഉറുമ്പായിരുന്നു."], 0.30),
]


def detect_speech_segments(wav_path):
    x, sr = sf.read(wav_path, dtype="float32")
    if x.ndim > 1:
        x = np.mean(x, axis=1)
    hop = int(sr * 0.02)
    rms = np.array([np.sqrt(np.mean(x[i : i + hop] ** 2)) for i in range(0, len(x) - hop, hop)])
    db = 20.0 * np.log10(rms + 1e-9)
    speech = binary_closing(db > -38.0, structure=np.ones(8))
    segs, in_s, s0 = [], False, 0
    for i, v in enumerate(speech):
        if v and not in_s:
            in_s, s0 = True, i
        elif not v and in_s:
            in_s = False
            segs.append((s0 * 0.02, i * 0.02))
    if in_s:
        segs.append((s0 * 0.02, len(speech) * 0.02))
    assert len(segs) == 44, f"Expected 44 segments, got {len(segs)}"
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
    in_p = os.path.join(AUDIO_DIR, f"_seg_in_{idx}.wav")
    out_p = os.path.join(AUDIO_DIR, f"_seg_out_{idx}.wav")
    sf.write(in_p, raw_seg, sr)
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", in_p, "-filter:a", f"atempo={tempo:.4f}", "-ar", str(sr), "-ac", "1", out_p],
        check=True,
    )
    y, _ = sf.read(out_p, dtype="float32")
    os.remove(in_p)
    os.remove(out_p)
    return y


def load_sfx(fname, trim_head_s=0.0):
    path = os.path.join(SFX_DIR, fname)
    x, sr = sf.read(path, dtype="float32")
    if x.ndim > 1:
        x = np.mean(x, axis=1)
    if sr != SR:
        x = signal.resample(x, int(round(len(x) * SR / sr))).astype(np.float32)
    if trim_head_s > 0:
        x = x[int(round(trim_head_s * SR)) :].copy()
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


def build_music_bed(t_beat2, t_beat3, t_rip, t_patient, t_end):
    """Arrange Mixkit 595 (Secret Garden) into 4-beat viral arc:
    - Beat 1 (0..t_beat2): silent hook (zero music so hook + foley grab attention)
    - Beat 2 (t_beat2..t_beat3): playful pizzicato strings section (0..22s looped)
    - Beat 3 (t_beat3..t_rip): full swelling strings section (44..66s) building tension
    - Beat 4 (t_rip..t_patient): hard 0.35s music dead-stop on rip -> low silent gap -> soft pizzicato coda (124..134s)
    """
    m_raw, sr = sf.read(os.path.join(MUSIC_DIR, "595_secret_garden.wav"), dtype="float32")
    if m_raw.ndim > 1:
        m_raw = np.mean(m_raw, axis=1)
    if sr != SR:
        m_raw = signal.resample(m_raw, int(round(len(m_raw) * SR / sr))).astype(np.float32)
    m_raw /= np.max(np.abs(m_raw)) + 1e-9

    buf = np.zeros(N_SAMPLES, dtype=np.float32)

    def place_fade(src_a, src_b, dst_t, dur_s, gain=1.0, fi=0.25, fo=0.25):
        n = int(round(dur_s * SR))
        seg = m_raw[int(src_a * SR) : int(src_a * SR) + n].copy()
        if len(seg) < n:
            seg = np.pad(seg, (0, n - len(seg)))
        nfi = min(len(seg), int(fi * SR))
        nfo = min(len(seg), int(fo * SR))
        if nfi > 0:
            seg[:nfi] *= np.linspace(0.0, 1.0, nfi, dtype=np.float32)
        if nfo > 0:
            seg[-nfo:] *= np.linspace(1.0, 0.0, nfo, dtype=np.float32)
        i0 = int(round(dst_t * SR))
        i1 = min(N_SAMPLES, i0 + len(seg))
        buf[i0:i1] += seg[: i1 - i0] * gain

    # Beat 2 playful pizzicato (first 20s + loop 1.0..19.5s cleanly crossfaded)
    d2 = t_beat3 - t_beat2
    if d2 <= 21.0:
        place_fade(0.0, d2, t_beat2, d2, gain=0.85, fi=0.35, fo=0.6)
    else:
        place_fade(0.0, 19.5, t_beat2, 19.5, gain=0.85, fi=0.35, fo=0.5)
        rem = d2 - 19.0
        place_fade(2.0, 2.0 + rem, t_beat2 + 19.0, rem + 0.3, gain=0.85, fi=0.5, fo=0.6)

    # Beat 3 swelling strings (44s..66s)
    d3 = t_rip - t_beat3
    place_fade(44.0, 44.0 + d3, t_beat3 - 0.25, d3 + 0.25, gain=1.05, fi=0.6, fo=0.06)

    # Beat 4: 0.45s dead stop on t_rip, then quiet pizzicato resolution from 124s..136s
    t_res = t_patient - 0.2
    d4 = TOTAL_SEC - t_res
    place_fade(124.0, 124.0 + d4, t_res, d4, gain=0.72, fi=0.45, fo=0.55)

    # Mid-scoop around 1.2 kHz (-3.5 dB) so Malayalam VO cuts through cleanly
    b_peq, a_peq = signal.iirpeak(1200.0 / (SR / 2), Q=1.1)
    bp = signal.lfilter(b_peq, a_peq, buf)
    buf = buf - 0.35 * bp
    return buf


def main():
    vo_raw, sr, segs = detect_speech_segments(os.path.join(AUDIO_DIR, "vo_48k.wav"))

    # Compute uniform crisp tempo (~1.27x) so total VO ends around 62.6s, leaving 62.6..65.0s for Follow CTA!
    tot_sp = sum((segs[e[0]][1] - segs[e[0]][0]) for e in SEG_MAP)
    tot_pa = sum(e[4] for e in SEG_MAP)
    target_end = 62.65
    # Include ~55ms per burst edge padding
    tempo = (tot_sp + len(SEG_MAP) * 0.055) / (target_end - tot_pa)
    print(f"Raw speech={tot_sp:.2f}s | Pauses={tot_pa:.2f}s | Uniform tempo={tempo:.3f}x")

    vo_buf = np.zeros(N_SAMPLES, dtype=np.float32)
    captions = []
    sentences = {}
    burst_times = {}
    t_cur = 0.04

    for seg_idx, sid, beat, chunks, pause in SEG_MAP:
        a0, b0 = segs[seg_idx]
        pad_a = max(0.0, a0 - 0.025)
        pad_b = min(len(vo_raw) / sr, b0 + 0.03)
        chunk_wav = vo_raw[int(pad_a * sr) : int(pad_b * sr)].copy()
        n_ed = min(len(chunk_wav) // 4, int(0.015 * sr))
        if n_ed > 0:
            chunk_wav[:n_ed] *= np.linspace(0, 1, n_ed, dtype=np.float32)
            chunk_wav[-n_ed:] *= np.linspace(1, 0, n_ed, dtype=np.float32)

        paced = tempo_segment(chunk_wav, sr, tempo, seg_idx)
        dur = len(paced) / sr
        burst_times[seg_idx] = (t_cur, t_cur + dur)

        idx = int(round(t_cur * SR))
        end = min(N_SAMPLES, idx + len(paced))
        vo_buf[idx:end] += paced[: end - idx]

        if sid not in sentences:
            sentences[sid] = {"id": sid, "beat": beat, "start": round(t_cur, 3), "end": round(t_cur + dur, 3)}
        else:
            sentences[sid]["end"] = round(t_cur + dur, 3)

        # Skip caption bubble for short chuckle burst 13 (*ഹഹ!*) -> show visual laugh instead, or show brief "ഹഹ!"
        if seg_idx != 13:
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

    for i in range(len(captions) - 1):
        if captions[i]["b"] < captions[i + 1]["a"] and (captions[i + 1]["a"] - captions[i]["b"]) <= 3:
            captions[i]["b"] = captions[i + 1]["a"]

    print("\n--- LOCKED VO SCENE TIMINGS ---")
    for s in sentences.values():
        s["start_frame"] = int(round(s["start"] * 30))
        s["end_frame"] = int(round(s["end"] * 30))
        print(f"B{s['beat']} {s['id']:17s}: {s['start']:5.2f}s - {s['end']:5.2f}s (f={s['start_frame']:4d}-{s['end_frame']:4d})")
    cta_frame = captions[-1]["b"]
    print(f"VO Ends at: {captions[-1]['end']:.2f}s (f={cta_frame}) -> Follow CTA window: f={cta_frame}..1950")

    # High-pass VO at 85Hz + normalize RMS to -19.8 dBFS
    sos_hp = signal.butter(2, 85, btype="high", fs=SR, output="sos")
    vo_clean = signal.sosfilt(sos_hp, vo_buf).astype(np.float32)
    vo_rms = np.sqrt(np.mean(vo_clean[np.abs(vo_clean) > 0.005] ** 2))
    vo_clean *= 10.0 ** (-19.8 / 20.0) / (vo_rms + 1e-9)

    # Music bed + smooth VO sidechain ducking
    s_map = {s["id"]: s for s in sentences.values()}
    t_rip_exact = burst_times[38][1] - 0.55
    bgm_buf = build_music_bed(
        t_beat2=s_map["s02_court_laugh"]["start"],
        t_beat3=s_map["s10_wet_leaf"]["start"],
        t_rip=t_rip_exact,
        t_patient=s_map["s14_patient_ok"]["start"],
        t_end=TOTAL_SEC,
    )
    win_duck = int(0.08 * SR)
    vo_env = np.sqrt(np.convolve(vo_clean ** 2, np.ones(win_duck, dtype=np.float32) / win_duck, mode="same"))
    vo_active = np.clip((vo_env - 0.008) / 0.04, 0.0, 1.0)
    bgm_base_gain = 10.0 ** (-9.5 / 20.0)
    duck_gain = bgm_base_gain * (1.0 - 0.62 * vo_active)
    bgm_mixed = bgm_buf * duck_gain

    # Load real Mixkit SFX WAVs trimmed cleanly to their true attack onset!
    clips = {
        "tongs": load_sfx("mk_tongs_clink.wav", 0.19),
        "bite": load_sfx("mk_wood_hit.wav", 0.03),
        "snap": load_sfx("mk_twig_snap.wav", 0.0),
        "branch_snap": load_sfx("mk_branch_snap.wav", 0.0),
        "whoosh_fast": load_sfx("mk_whoosh_fast.wav", 0.58),
        "whoosh_trans": load_sfx("mk_whoosh_trans.wav", 0.45),
        "air_whoosh": load_sfx("mk_air_whoosh.wav", 0.38),
        "pop": load_sfx("mk_whoosh_pop.wav", 0.0),
        "crowd_laugh": load_sfx("mk_crowd_laugh.wav", 0.11),
        "crowd_clap": load_sfx("mk_crowd_applause_laugh.wav", 0.80),
        "clap_only": load_sfx("mk_crowd_clap.wav", 0.50),
        "cloth_slide": load_sfx("mk_cloth_slide.wav", 0.52),
        "paper_move": load_sfx("mk_paper_move.wav", 0.17),
        "paper_rip": load_sfx("mk_paper_crumple.wav", 0.05),
        "knife_slice": load_sfx("mk_knife_slice.wav", 0.01),
        "soggy_cloth": load_sfx("mk_soggy_cloth.wav", 0.07),
        "gear_lock": load_sfx("mk_gear_lock.wav", 0.02),
        "quick_lock": load_sfx("mk_quick_lock.wav", 0.0),
        "shut_lock": load_sfx("mk_shut_lock.wav", 0.11),
        "shutter": load_sfx("mk_shutter_click.wav", 0.13),
        "metal_click": load_sfx("mk_metal_click.wav", 0.17),
        "riser": load_sfx("mk_riser.wav", 1.15),
        "deep_impact": load_sfx("mk_deep_impact.wav", 0.24),
        "big_impact": load_sfx("mk_big_impact.wav", 1.22),
        "heartbeat": load_sfx("mk_heartbeat.wav", 0.03),
        "fail": load_sfx("mk_system_fail.wav", 0.0),
    }

    sfx_buf = np.zeros(N_SAMPLES, dtype=np.float32)
    t_b0 = s_map["s00_hook_bite"]["start"]
    t_b1 = s_map["s01_hook_snap"]["start"]
    t_c2 = s_map["s02_court_laugh"]["start"]
    t_c3 = s_map["s03_no_tools"]["start"]
    t_c4 = s_map["s04_rival_taunt"]["start"]
    t_c5 = s_map["s05_taunt_cu"]["start"]
    t_c6 = s_map["s06_rival_win"]["start"]
    t_c7 = s_map["s07_crowd_clap"]["start"]
    t_c8 = s_map["s08_sushruta_row"]["start"]
    t_c9 = s_map["s09_ant_row_cu"]["start"]
    t_c10 = s_map["s10_wet_leaf"]["start"]
    t_c11 = s_map["s11_xray_latch"]["start"]
    t_c12 = s_map["s12_xray_atp"]["start"]
    t_c13 = s_map["s13_pressure_rip"]["start"]
    t_c14 = s_map["s14_patient_ok"]["start"]
    t_c15 = s_map["s15_stapler_end"]["start"]
    t_cta = cta_frame / 30.0

    events = [
        # Beat 1 Hook: Sub thump + brass tongs + ant clamp + crisp chitin snap!
        (0.02, "deep_impact", -11.5, 0.65),
        (burst_times[0][0] + 0.65, "tongs", -11.5, 0.45),
        (burst_times[1][1] - 0.55, "bite", -10.0, 0.25),
        (burst_times[3][0] + 0.35, "snap", -6.8, 0.45),
        (t_c2 - 0.16, "whoosh_fast", -8.5, 0.40),

        # Beat 2 Court Laugh & Tools
        (burst_times[8][0], "crowd_laugh", -15.0, 1.5),
        (t_c3 - 0.08, "whoosh_trans", -9.5, 0.40),
        (burst_times[11][0] + 0.2, "tongs", -13.0, 0.35),
        (burst_times[12][0] + 0.3, "cloth_slide", -13.5, 0.55),

        # Rival Taunt -> Sew -> Applause
        (t_c4 - 0.04, "pop", -9.0, 0.20),
        (t_c5 - 0.05, "shutter", -11.0, 0.20),
        (t_c6 - 0.12, "whoosh_fast", -9.0, 0.40),
        (t_c6 + 0.55, "cloth_slide", -13.0, 0.50),
        (t_c6 + 1.15, "cloth_slide", -13.5, 0.45),
        (t_c7 - 0.04, "pop", -9.5, 0.20),
        (t_c7 + 0.45, "crowd_clap", -15.5, 1.8),

        # Sushruta Jar -> Ant Clips Lock Row
        (t_c8 - 0.14, "whoosh_trans", -9.0, 0.45),
        (burst_times[20][0] + 0.2, "paper_move", -14.0, 0.45),
        (burst_times[20][1] - 0.9, "bite", -12.0, 0.22),
        (burst_times[20][1] - 0.4, "bite", -12.0, 0.22),
        (burst_times[22][0] + 0.1, "snap", -10.0, 0.30),
        (burst_times[23][0] + 0.35, "quick_lock", -9.5, 0.30),
        (burst_times[23][0] + 0.70, "quick_lock", -9.5, 0.30),
        (burst_times[23][1] - 0.25, "shut_lock", -9.5, 0.35),

        # Beat 3 Analogy & X-Ray
        (t_c10 - 0.15, "air_whoosh", -8.5, 0.60),
        (burst_times[25][0] + 0.6, "paper_move", -12.5, 0.45),
        (burst_times[26][0] + 0.22, "paper_rip", -9.5, 0.55),
        (burst_times[26][0] + 0.25, "knife_slice", -11.5, 0.40),
        (t_c11 - 0.12, "whoosh_fast", -8.5, 0.45),
        (burst_times[30][0] + 0.2, "heartbeat", -12.0, 1.4),
        (burst_times[32][0] + 0.05, "gear_lock", -8.5, 0.55),
        (t_c12 - 0.04, "pop", -9.5, 0.20),
        (burst_times[33][0] + 0.2, "branch_snap", -10.5, 0.35),
        (burst_times[36][0] + 0.3, "riser", -10.5, 1.35),

        # Beat 4 Pressure Rip Disaster -> Patient OK -> Stapler Click -> CTA
        (t_c13 - 0.02, "heartbeat", -10.0, 1.1),
        (burst_times[38][0] + 0.2, "soggy_cloth", -11.5, 0.65),
        (burst_times[38][1] - 0.55, "paper_rip", -7.0, 0.80),
        (burst_times[38][1] - 0.52, "knife_slice", -8.5, 0.50),
        (burst_times[39][0] - 0.02, "deep_impact", -7.5, 0.60),
        (burst_times[39][0] + 0.15, "fail", -12.0, 0.60),

        (t_c14 - 0.12, "air_whoosh", -9.0, 0.55),
        (burst_times[41][0] + 0.3, "quick_lock", -11.5, 0.25),
        (t_c15 - 0.04, "pop", -10.0, 0.20),
        (burst_times[42][0] + 1.1, "shutter", -8.0, 0.25),
        (burst_times[43][1] - 0.25, "metal_click", -7.5, 0.40),
        (t_cta, "pop", -8.5, 0.25),
    ]
    for st_s, cname, gdb, md in events:
        add_sfx(sfx_buf, clips[cname], st_s, gdb, max_dur_s=md)

    mix = vo_clean + bgm_mixed + sfx_buf
    cur_rms = 20.0 * np.log10(np.sqrt(np.mean(mix ** 2)) + 1e-9)
    mix *= 10.0 ** ((-19.5 - cur_rms) / 20.0)
    tp = 10.0 ** (-9.3 / 20.0)
    mix = np.tanh(mix / tp) * tp
    final_rms = 20.0 * np.log10(np.sqrt(np.mean(mix ** 2)) + 1e-9)
    final_pk = 20.0 * np.log10(np.max(np.abs(mix)) + 1e-9)

    pub_dir = os.path.join(ROOT, "public")
    os.makedirs(pub_dir, exist_ok=True)
    sf.write(os.path.join(pub_dir, "soundtrack.wav"), mix, SR, subtype="PCM_16")
    sf.write(os.path.join(AUDIO_DIR, "sfx_only.wav"), sfx_buf, SR, subtype="PCM_16")
    sf.write(os.path.join(AUDIO_DIR, "music_only.wav"), bgm_mixed, SR, subtype="PCM_16")

    # Compute transient count & cut sync
    win, hop = int(SR * 0.05), int(SR * 0.025)
    rms_dbs, times = [], []
    for i in range(0, len(mix) - win, hop):
        rms_dbs.append(20.0 * np.log10(np.sqrt(np.mean(mix[i : i + win] ** 2)) + 1e-9))
        times.append(i / SR)
    diff_db = np.diff(np.array(rms_dbs))
    transients = []
    for i, d in enumerate(diff_db):
        if d > 10.0:
            tv = float(times[i])
            if not transients or tv - transients[-1] > 0.35:
                transients.append(round(tv, 2))

    with open(os.path.join(AUDIO_DIR, "vo_timeline.json"), "w", encoding="utf-8") as f:
        json.dump(
            {
                "total_sec": TOTAL_SEC,
                "total_frames": int(round(TOTAL_SEC * 30)),
                "tempo_applied": round(float(tempo), 4),
                "sentences": list(sentences.values()),
                "captions": captions,
                "cta_start_frame": cta_frame,
            },
            f,
            ensure_ascii=False,
            indent=2,
        )

    metrics = {
        "duration_sec": TOTAL_SEC,
        "overall_rms_dbfs": round(float(final_rms), 2),
        "peak_dbfs": round(float(final_pk), 2),
        "placed_sfx_events": len(events),
        "detected_transients": len(transients),
        "cta_start_frame": cta_frame,
    }
    with open(os.path.join(AUDIO_DIR, "soundtrack_metrics.json"), "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)
    print("AUDIO MIX COMPLETE:", json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
