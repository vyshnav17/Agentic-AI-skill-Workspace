#!/usr/bin/env bash
# Installs the free speech-to-text model in Claude's sandbox. Usage: bash setup.sh [en|other]
# en = English model (Parakeet). Anything else = Omnilingual (1,600+ languages, ~1 GB download).
set -u; L="${1:-en}"; W=~/script; mkdir -p $W/models; cd $W
pip install -q --break-system-packages sherpa-onnx soundfile numpy >/dev/null 2>&1 || pip install --break-system-packages sherpa-onnx soundfile numpy
B=https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models
if [ "$L" = "en" ]; then
  [ -d models/parakeet ] || { curl -fsSL $B/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.tar.bz2 | tar xj -C models && mv models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8 models/parakeet; }
else
  [ -d models/omni ] || { curl -fsSL $B/sherpa-onnx-omnilingual-asr-1600-languages-1B-ctc-int8-2025-11-12.tar.bz2 | tar xj -C models && mv models/sherpa-onnx-omnilingual-asr-1600-languages-1B-ctc-int8-2025-11-12 models/omni; }
fi
command -v ffmpeg >/dev/null || pip install -q --break-system-packages imageio-ffmpeg
ls models; echo "[setup] done"
