import json
import subprocess
import numpy as np
from faster_whisper import WhisperModel

wav = r"d:\vid editting\research\reels\DfRq8_bsv_W\audio.mp3"
cmd = [
    "ffmpeg", "-v", "error", "-i", wav,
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

out_path = r"d:\vid editting\research\reels\DfRq8_bsv_W\transcript.json"
with open(out_path, "w", encoding="utf-8") as f:
    json.dump({"language": info.language, "segments": transcript}, f, ensure_ascii=False, indent=2)

print(f"Language: {info.language}, Total Segments: {len(transcript)}")
for t in transcript:
    print(f"[{t['start']:6.1f}s - {t['end']:6.1f}s] {t['text']}")
