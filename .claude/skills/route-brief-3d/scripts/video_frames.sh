#!/usr/bin/env bash
# video_frames.sh VIDEO [seconds_between_frames=2.5] [out_dir=frames]
# Extracts frames and builds numbered contact sheets (12 frames each) so you can read a driver's video in order.
set -euo pipefail
v="${1:?usage: video_frames.sh VIDEO [secs] [outdir]}"; every="${2:-2.5}"; out="${3:-frames}"; mkdir -p "$out"
ffprobe -v error -show_entries format=duration:stream=width,height -of default=nw=1 "$v" || true
ffmpeg -v error -y -i "$v" -vf "fps=1/${every},scale=640:-1" "$out/f_%03d.png"
python3 - "$out" "$every" <<'PY'
import sys, glob
from PIL import Image, ImageDraw
out, every = sys.argv[1], float(sys.argv[2])
fs = sorted(glob.glob(out + '/f_*.png')); print(len(fs), 'frames')
for sheet in range(0, len(fs), 12):
    chunk = fs[sheet:sheet+12]; ims = [Image.open(f) for f in chunk]; w, h = ims[0].size; cols = 3; rows = (len(ims)+cols-1)//cols
    c = Image.new('RGB', (w*cols, h*rows))
    for i, im in enumerate(ims):
        c.paste(im, ((i % cols)*w, (i//cols)*h)); ImageDraw.Draw(c).text(((i % cols)*w+6, (i//cols)*h+6), 't=%.1fs' % ((sheet+i)*every), fill=(255, 255, 0))
    name = '%s/sheet_%02d.png' % (out, sheet//12+1); c.save(name); print(name)
PY
