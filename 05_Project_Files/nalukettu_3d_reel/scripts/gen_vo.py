import asyncio
import json
import os
import subprocess
import edge_tts
import numpy as np
import soundfile as sf

ROOT = r"d:\vid editting\05_Project_Files\nalukettu_3d_reel"
PARTS_DIR = os.path.join(ROOT, "audio", "vo_parts")
os.makedirs(PARTS_DIR, exist_ok=True)

# Format: (id, beat, tts_text, caption_chunks_1_to_3_words, post_pause_sec)
SENTENCES = [
    (
        "s01_hook",
        1,
        "അയാൾ സ്വന്തം പുതിയ വീടിന്റെ നടുവിലെ മേൽക്കൂര മുഴുവൻ വെട്ടിത്തുറന്ന് നടുമുറ്റത്ത് ഒരു വലിയ ഓട്ടയിട്ടു!",
        ["അയാൾ സ്വന്തം", "പുതിയ വീടിന്റെ", "നടുവിലെ മേൽക്കൂര", "മുഴുവൻ വെട്ടിത്തുറന്ന്", "നടുമുറ്റത്ത് ഒരു", "വലിയ ഓട്ടയിട്ടു!"],
        0.12,
    ),
    (
        "s02_rival",
        2,
        "നോക്ക്, തൊട്ടപ്പുറത്ത് ഒരു മോഡേൺ കോൺട്രാക്ടർ നാല് എസിയും വെച്ച് തിളങ്ങുന്ന വെളുത്ത കോൺക്രീറ്റ് വീട് പണിയുവാ.",
        ["നോക്ക്, തൊട്ടപ്പുറത്ത്", "ഒരു Modern Contractor", "നാല് AC-യും വെച്ച്", "തിളങ്ങുന്ന വെളുത്ത", "Concrete വീട്", "പണിയുവാ."],
        0.14,
    ),
    (
        "s03_laugh",
        2,
        "മഴയും വെയിലും അകത്തുവീഴുന്ന ഈ ഓട്ട കണ്ടിട്ട് അയാൾ പൊട്ടിച്ചിരിച്ചു: അണ്ണാ, അകത്ത് മീൻ വളർത്താനാണോ?",
        ["മഴയും വെയിലും", "അകത്തുവീഴുന്ന", "ഈ ഓട്ട കണ്ടിട്ട്", "അയാൾ പൊട്ടിച്ചിരിച്ചു:", "\"അണ്ണാ, അകത്ത്", "മീൻ വളർത്താനാണോ?\""],
        0.20,
    ),
    (
        "s04_ashari",
        2,
        "പക്ഷെ ആശാരി ഒന്നും മിണ്ടിയില്ല. കട്ടിയുള്ള ചുവന്ന വെട്ടുകല്ലും ഓടും തടിയും വെച്ച് അയാൾ പണി തീർത്തു.",
        ["പക്ഷെ ആശാരി", "ഒന്നും മിണ്ടിയില്ല.", "കട്ടിയുള്ള ചുവന്ന", "വെട്ടുകല്ലും ഓടും", "തടിയും വെച്ച്", "അയാൾ പണി തീർത്തു."],
        0.16,
    ),
    (
        "s05_win",
        2,
        "ആദ്യം കയറിത്താമസിച്ചത് കോൺട്രാക്ടറാണ്. പുറത്ത് നല്ല പൊരിവെയിലാണെങ്കിലും, കട്ടി ഗ്ലാസ് ജനലിലൂടെ നോക്കിയാ അകത്ത് മഞ്ഞുപോലെ തണുപ്പ്!",
        ["ആദ്യം കയറിത്താമസിച്ചത്", "Contractor ആണ്.", "പുറത്ത് നല്ല", "പൊരിവെയിലാണെങ്കിലും,", "കട്ടി Glass", "ജനലിലൂടെ നോക്കിയാ", "അകത്ത് മഞ്ഞുപോലെ", "തണുപ്പ്!"],
        0.14,
    ),
    (
        "s06_clap",
        2,
        "ഇതാണ് മോഡേൺ ടെക്നോളജി, കറണ്ട് ബിൽ ഒക്കെ ഞാൻ നോക്കിക്കോളാം എന്ന് പറഞ്ഞ് നാട്ടുകാർ മുഴുവൻ കൈയടിച്ചു. പാവം ആശാരിയുടെ വീട് കണ്ട് എല്ലാവരും ചിരിച്ചു.",
        ["\"ഇതാണ് Modern", "Technology!\"", "\"Current Bill ഒക്കെ", "ഞാൻ നോക്കിക്കോളാം\"", "എന്ന് പറഞ്ഞ്", "നാട്ടുകാർ മുഴുവൻ", "കൈയടിച്ചു.", "ആശാരിയുടെ വീട് കണ്ട്", "എല്ലാവരും ചിരിച്ചു."],
        0.22,
    ),
    (
        "s07_april",
        3,
        "പക്ഷെ ഏപ്രിൽ മാസം കത്തിക്കയറുന്ന ഉച്ചവെയിൽ വന്നു.",
        ["പക്ഷെ ഏപ്രിൽ മാസം", "കത്തിക്കയറുന്ന", "ഉച്ചവെയിൽ വന്നു."],
        0.12,
    ),
    (
        "s08_car",
        3,
        "സംഭവം എന്താണെന്നുവെച്ചാൽ, വെയിലത്ത് നിർത്തിയ കാറിനുള്ളിലെ പോലെ ആ വെളുത്ത കോൺക്രീറ്റ് സ്ലാബ് ഹീറ്റ് മുഴുവൻ വലിച്ചെടുത്ത് അകത്തോട്ട് ഇറക്കിത്തുടങ്ങി.",
        ["സംഭവം എന്താണെന്നുവെച്ചാൽ,", "വെയിലത്ത് നിർത്തിയ", "കാറിനുള്ളിലെ പോലെ", "ആ വെളുത്ത", "Concrete Slab", "Heat മുഴുവൻ", "വലിച്ചെടുത്ത് അകത്തോട്ട്", "ഇറക്കിത്തുടങ്ങി."],
        0.14,
    ),
    (
        "s09_chimney",
        3,
        "നോക്കിക്കോ, ആശാരിയുടെ വീട്ടിൽ വേറൊരു മാജിക് നടന്നു. കട്ടിയുള്ള വെട്ടുകല്ലും മരത്തട്ടും ചൂടിനെ തടഞ്ഞു; ചൂടായ വായു നടുമുറ്റത്തെ ഓട്ടയിലൂടെ ചിമ്മിനി പോലെ പുറത്തേക്ക് പോയി, തണുത്ത കാറ്റ് വരാന്തയിലൂടെ അകത്തേക്കും കയറി.",
        ["നോക്കിക്കോ,", "ആശാരിയുടെ വീട്ടിൽ", "വേറൊരു മാജിക് നടന്നു.", "കട്ടിയുള്ള വെട്ടുകല്ലും", "മരത്തട്ടും ചൂടിനെ", "തടഞ്ഞു;", "ചൂടായ വായു", "നടുമുറ്റത്തെ ഓട്ടയിലൂടെ", "Chimney പോലെ", "പുറത്തേക്ക് പോയി,", "തണുത്ത കാറ്റ്", "വരാന്തയിലൂടെ അകത്തേക്കും", "കയറി."],
        0.20,
    ),
    (
        "s10_powercut",
        4,
        "അങ്ങനെ സീസണിലെ ഏറ്റവും ചൂടുള്ള ആ ഉച്ചയ്ക്ക്, പെട്ടെന്ന് കറണ്ട് പോയി. നാല് എസിയും ശബ്ദമില്ലാതെ നിന്നു.",
        ["ഏറ്റവും ചൂടുള്ള", "ആ ഉച്ചയ്ക്ക്,", "പെട്ടെന്ന് Current പോയി.", "നാല് AC-യും", "ശബ്ദമില്ലാതെ നിന്നു."],
        0.16,
    ),
    (
        "s11_payoff",
        4,
        "കോൺക്രീറ്റ് വീട് ഒരു പ്രഷർ കുക്കർ പോലെ തിളച്ചപ്പോൾ... ആശാരി നടുമുറ്റത്ത് ചൂട് ചായ ഊതിക്കുടിച്ച് ഇളംകാറ്റ് കൊണ്ടിരുന്നു.",
        ["Concrete വീട് ഒരു", "Pressure Cooker പോലെ", "തിളച്ചപ്പോൾ...", "ആശാരി നടുമുറ്റത്ത്", "ചൂട് ചായ ഊതിക്കുടിച്ച്", "ഇളംകാറ്റ് കൊണ്ടിരുന്നു."],
        0.20,
    ),
]


def chunk_weights(chunks):
    # Weight each caption chunk by non-space character count + small punctuation pause boost
    weights = []
    for c in chunks:
        chars = len(c.replace(" ", ""))
        extra = 2.5 if any(p in c for p in [",", ":", ".", "!", "?"]) else 0.0
        weights.append(max(3.0, chars + extra))
    total = sum(weights)
    return [w / total for w in weights]


async def synth(rate="+17%"):
    timeline = []
    captions = []
    t_cursor = 0.0
    sr = 48000
    all_samples = []

    for sid, beat, tts_txt, chunks, pause in SENTENCES:
        mp3 = os.path.join(PARTS_DIR, f"{sid}.mp3")
        wav = os.path.join(PARTS_DIR, f"{sid}.wav")
        comm = edge_tts.Communicate(tts_txt, "ml-IN-MidhunNeural", rate=rate)
        await comm.save(mp3)
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-i",
                mp3,
                "-af",
                "silenceremove=start_periods=1:start_silence=0.02:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_silence=0.02:start_threshold=-42dB,areverse",
                "-ar",
                str(sr),
                "-ac",
                "1",
                wav,
            ],
            check=True,
        )
        data, _ = sf.read(wav, dtype="float32")
        dur = len(data) / sr

        # Allocate caption chunks within [t_cursor, t_cursor + dur]
        w_fracs = chunk_weights(chunks)
        ct = t_cursor
        for ch, wf in zip(chunks, w_fracs):
            cd = dur * wf
            captions.append(
                {
                    "a": int(round(ct * 30)),
                    "b": int(round((ct + cd) * 30)),
                    "start": round(ct, 3),
                    "end": round(ct + cd, 3),
                    "text": ch,
                    "beat": beat,
                }
            )
            ct += cd

        timeline.append(
            {
                "id": sid,
                "beat": beat,
                "start": round(t_cursor, 3),
                "end": round(t_cursor + dur, 3),
                "dur": round(dur, 3),
                "start_frame": int(round(t_cursor * 30)),
                "end_frame": int(round((t_cursor + dur) * 30)),
                "tts_text": tts_txt,
            }
        )
        all_samples.append(data)
        all_samples.append(np.zeros(int(round(pause * sr)), dtype="float32"))
        print(
            f"B{beat} {sid:13s}: {t_cursor:5.2f}s - {t_cursor+dur:5.2f}s (dur={dur:5.2f}s, f={int(round(t_cursor*30)):4d}-{int(round((t_cursor+dur)*30)):4d})"
        )
        t_cursor += dur + pause

    # Ensure strictly contiguous caption frames with no 1-frame gaps inside a sentence
    for i in range(len(captions) - 1):
        if captions[i]["b"] < captions[i + 1]["a"] and (captions[i + 1]["a"] - captions[i]["b"]) <= 2:
            captions[i]["b"] = captions[i + 1]["a"]

    full = np.concatenate(all_samples)
    out_wav = os.path.join(ROOT, "audio", "voice.wav")
    sf.write(out_wav, full, sr)
    total_dur = len(full) / sr
    total_words = sum(len(" ".join(s[3]).split()) for s in SENTENCES)
    print(f"TOTAL: {total_dur:.2f}s ({int(round(total_dur * 30))} frames @ 30fps) | Words: {total_words}")

    with open(os.path.join(ROOT, "audio", "vo_timeline.json"), "w", encoding="utf-8") as f:
        json.dump(
            {
                "total_sec": round(total_dur, 3),
                "total_frames": int(round(total_dur * 30)),
                "word_count": total_words,
                "sentences": timeline,
                "captions": captions,
            },
            f,
            ensure_ascii=False,
            indent=2,
        )


if __name__ == "__main__":
    asyncio.run(synth())
