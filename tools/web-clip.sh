#!/usr/bin/env bash
# Turn a phone clip into a small 9:16 web MP4 + a poster still for the journal.
#
#   tools/web-clip.sh ~/Downloads/IMG_1234.MOV 1        -> public/journal/media/day-01.mp4 and day-01.jpg
#   tools/web-clip.sh clip.mov 12 00:00:03 00:00:18      -> keep only 0:03 to 0:18
#
# Needs ffmpeg (brew install ffmpeg). Output: 720x1280, ~2–5 MB for 15–30 s, sound kept (muted on the page until tapped).
set -euo pipefail
in="$1"; day=$(printf '%02d' "$2"); start="${3:-}"; end="${4:-}"
dir="$(cd "$(dirname "$0")/.." && pwd)/public/journal/media"
mkdir -p "$dir"
trim=(); [ -n "$start" ] && trim+=(-ss "$start"); [ -n "$end" ] && trim+=(-to "$end")
ffmpeg -y -hide_banner -loglevel error "${trim[@]}" -i "$in" \
	-vf "scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=30" \
	-c:v libx264 -preset slow -crf 27 -profile:v high -pix_fmt yuv420p -movflags +faststart \
	-c:a aac -b:a 96k -ac 2 "$dir/day-$day.mp4"
ffmpeg -y -hide_banner -loglevel error -ss 0.5 -i "$dir/day-$day.mp4" -frames:v 1 -q:v 4 "$dir/day-$day.jpg"
ls -lh "$dir/day-$day.mp4" "$dir/day-$day.jpg"
echo "Add to js/journal-data.js:  video: 'media/day-$day.mp4', poster: 'media/day-$day.jpg',"
