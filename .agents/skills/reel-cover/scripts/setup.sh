#!/usr/bin/env bash
# One-time setup for reel covers in Claude's sandbox. Safe to re-run.
set -u; W=~/cover; mkdir -p $W/fonts; cd $W
P="pip install -q --break-system-packages"
$P dlib-bin "rembg[cpu]" onnxruntime opencv-python-headless pillow pillow-heif numpy playwright >/dev/null 2>&1 || $P dlib-bin "rembg[cpu]" onnxruntime opencv-python-headless pillow pillow-heif numpy playwright
# face landmarks (github.com/... release URLs can 403; raw.githubusercontent.com works)
[ -s sp68.dat ] || curl -sSL https://raw.githubusercontent.com/davisking/dlib-models/master/shape_predictor_68_face_landmarks.dat.bz2 | bunzip2 > sp68.dat
# person cut-out models (rembg's own downloader times out after 30 s, so fetch them first)
R=https://github.com/danielgatis/rembg/releases/download/v0.0.0
for m in isnet-general-use u2net_human_seg; do
  mkdir -p ~/.rembg/models/$m ~/.u2net
  [ -s ~/.rembg/models/$m/$m.onnx ] || curl -sSL -o ~/.rembg/models/$m/$m.onnx $R/$m.onnx
  ln -sf ~/.rembg/models/$m/$m.onnx ~/.u2net/$m.onnx
done
# fonts from npm (Google Fonts is usually blocked)
cd fonts; for p in @fontsource/inter-tight @fontsource/jetbrains-mono @fontsource/anek-malayalam; do n=${p#@fontsource/}; [ -d $n ] || { npm pack $p --silent >/dev/null 2>&1 && tar xzf fontsource-$n-*.tgz && mv package $n && rm -f fontsource-$n-*.tgz; }; done; cd ..
# headless browser: preinstalled Playwright Chromium, else npm @sparticuz/chromium
python3 - <<'PY' 2>/dev/null && echo playwright > browser.txt || { mkdir -p chromium && (cd chromium && npm init -y >/dev/null 2>&1 && npm i --silent @sparticuz/chromium@131 >/dev/null 2>&1) && (cd chromium && node -e "require('@sparticuz/chromium').executablePath().then(p=>console.log(p))") > browser.txt; }
from playwright.sync_api import sync_playwright
with sync_playwright() as p: p.chromium.launch().close()
PY
ls -la sp68.dat ~/.rembg/models/*/ fonts; echo "browser: $(cat browser.txt)"; echo "[setup] done"
