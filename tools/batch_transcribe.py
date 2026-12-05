import json
import subprocess
import numpy as np
from faster_whisper import WhisperModel

def transcribe_file(audio_path, out_json):
    cmd = [
        "ffmpeg", "-v", "error", "-i", audio_path,
        "-f", "f32le", "-ac", "1", "-ar", "16000", "-"
    ]
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    audio = np.frombuffer(proc.stdout, np.float32)

    model = WhisperModel("small", device="cpu", compute_type="int8")
    segments, info = model.transcribe(
        audio,
        vad_filter=False,
        condition_on_previous_text=False,
        no_speech_threshold=1.0,
        temperature=[0.0, 0.2, 0.4],
        beam_size=5,
    )

    transcript = []
    for s in segments:
        transcript.append({"start": round(s.start, 2), "end": round(s.end, 2), "text": s.text.strip()})

    with open(out_json, "w", encoding="utf-8") as f:
        json.dump({"language": info.language, "segments": transcript}, f, ensure_ascii=False, indent=2)

    print(f"Done {audio_path}: lang={info.language}, segs={len(transcript)}")
    for t in transcript[:6]:
        print(f"  [{t['start']}s] {t['text']}")

transcribe_file(r"d:\vid editting\research\reference_analysis\vid1\audio.wav", r"d:\vid editting\research\reference_analysis\vid1\transcript.json")
transcribe_file(r"d:\vid editting\research\reference_analysis\vid3\audio.wav", r"d:\vid editting\research\reference_analysis\vid3\transcript.json")
