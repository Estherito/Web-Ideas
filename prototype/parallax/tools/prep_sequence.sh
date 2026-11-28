#!/usr/bin/env bash
# Turn a rendered or generated film into the engine's image-sequence format.
#
#   tools/prep_sequence.sh <scene-id> <desktop-video> [mobile-video] [frames]
#
#   desktop-video  16:9 master (ProRes, PNG-sequence video or high-bitrate MP4)
#   mobile-video   9:16 master composed for phones (optional: falls back to a
#                  centre crop of the desktop video, which usually loses the subject)
#   frames         frame count per tier, default 96 (keep 60-120; see ASSET_SPEC.md)
#
# Writes assets/scenes/<scene-id>/frames/{1600,900}/0001.webp ... plus
# frames/manifest.json and poster-desktop.webp / poster-mobile.webp.
# Every frame is forced to strict grayscale. Requires ffmpeg + ffprobe.
set -euo pipefail

SCENE="${1:?scene id}"; DESK="${2:?desktop video}"; MOB="${3:-}"; COUNT="${4:-96}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/assets/scenes/$SCENE/frames"
command -v ffmpeg >/dev/null || { echo "ffmpeg is required" >&2; exit 1; }

extract() { # src tier w h crop
  local src="$1" tier="$2" w="$3" h="$4" crop="$5"
  local dur fps
  dur="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$src")"
  fps="$(awk -v c="$COUNT" -v d="$dur" 'BEGIN{ if (d<=0) d=1; printf "%.5f", c/d }')"
  rm -rf "$OUT/$tier"; mkdir -p "$OUT/$tier"
  ffmpeg -v error -y -i "$src" \
    -vf "fps=$fps,${crop}scale=$w:$h:force_original_aspect_ratio=increase:flags=lanczos,crop=$w:$h,format=gray,format=rgb24" \
    -frames:v "$COUNT" -c:v libwebp -quality 72 -compression_level 6 "$OUT/$tier/%04d.webp"
  ls "$OUT/$tier" | wc -l | tr -d ' '
}

n1="$(extract "$DESK" 1600 1600 900 "")"
if [ -n "$MOB" ]; then
  n2="$(extract "$MOB" 900 900 1600 "")"
else
  echo "warning: no mobile master; using a centre crop of the desktop film" >&2
  n2="$(extract "$DESK" 900 900 1600 "crop=ih*9/16:ih,")"
fi

cat > "$OUT/manifest.json" <<JSON
{
  "tiers": {
    "1600": { "count": $n1, "width": 1600, "height": 900 },
    "900": { "count": $n2, "width": 900, "height": 1600 }
  }
}
JSON
cp "$OUT/1600/0001.webp" "$ROOT/assets/scenes/$SCENE/poster-desktop.webp"
cp "$OUT/900/0001.webp" "$ROOT/assets/scenes/$SCENE/poster-mobile.webp"
du -sh "$OUT/1600" "$OUT/900"
echo "Done: $n1 desktop + $n2 mobile frames. Update 'keys' in assets/manifest.json if the count changed."
