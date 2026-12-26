#!/usr/bin/env bash
# Encode frames + mix_raw.wav -> MP4 (linear gain to -14 LUFS + -1 dBFS limiter) + ASS subtitle burn-in, then QA.
# Usage: bash finish.sh "Title Of Short"
set -euo pipefail
T="${1:-OTW-Ala-Indonesia}"
F="out/${T// /-}.mp4"
mkdir -p out

# Measure integrated loudness of mix_raw.wav and apply ONE linear gain + peak limiter (preserves -6.0 dB ratio)
MEASURED=$(ffmpeg -i mix_raw.wav -af ebur128=peak=true -f null - 2>&1 | awk '/^\s+I:/{val=$2} END{print val}')
if [ -n "${MEASURED:-}" ]; then
  GAIN=$(python3 -c "print(f'{max(-12.0, min(12.0, -14.0 - float(\"$MEASURED\"))):.2f}dB')")
else
  GAIN="0dB"
fi
echo "Audio gain: ${GAIN} (from ${MEASURED:-unknown} LUFS -> target -14 LUFS)"
ffmpeg -v error -y -i mix_raw.wav -af "volume=${GAIN},alimiter=limit=-1dB:level=false" -ar 48000 -ac 2 mix.wav

# Subtitle burn-in filter if work/captions.ass exists
VF_OPT=()
if [ -f "work/captions.ass" ]; then
  echo "Burning in subtitles from work/captions.ass"
  VF_OPT=(-vf "ass=work/captions.ass")
fi

# Encode H.264 CRF 17 + AAC 192k
ffmpeg -v error -y -framerate 30 -i frames/f%04d.jpg -i mix.wav \
  "${VF_OPT[@]}" \
  -map 0:v:0 -map 1:a:0 \
  -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart "$F"

DUR=$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$F")
ffprobe -v error -show_entries format=duration -show_entries stream=width,height,r_frame_rate -of compact "$F"

echo "--- QA (empty = no black/frozen spans)"
ffmpeg -i "$F" -vf "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true
ffmpeg -i "$F" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1

# Full-duration QA contact sheet (40 evenly spaced frames across the entire video)
QA_FPS=$(python3 -c "d=max(float('${DUR:-1}'), 0.1); print(f'{40.0/d:.6f}')")
ffmpeg -v error -y -i "$F" -vf "fps=${QA_FPS},scale=180:-1,tile=10x4" -frames:v 1 out/qa_sheet.jpg
echo "Wrote $F and full-duration out/qa_sheet.jpg (${DUR}s)"
