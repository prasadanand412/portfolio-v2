"""Generate a coloured-ASCII loop from japanese-arch.jpg, in the style of
ascii-art-mt-fuji.mp4: every character cell keeps the colour of the source
pixel, so the photo reads through the glyphs. A slow zoom and a gentle wave
through the water make the still image move.

Run: python scripts/gen-ascii-arch.py
"""

import math
import os
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "japanese-arch.jpg"
OUT = ROOT / "public" / "ascii-arch.mp4"
POSTER = ROOT / "public" / "ascii-arch-poster.png"

W, H = 1920, 1080
CELL = 10
GW, GH = W // CELL, H // CELL
FPS = 60
DURATION = 8
FRAMES = FPS * DURATION
RAMP = " .:-=+*#%@"
FONT_PATH = "C:/Windows/Fonts/consolab.ttf"


def glyph_atlas():
    font = ImageFont.truetype(FONT_PATH, CELL + 1)
    masks = []
    for ch in RAMP:
        img = Image.new("L", (CELL, CELL), 0)
        d = ImageDraw.Draw(img)
        d.text((CELL / 2, CELL / 2 - 1), ch, font=font, fill=255, anchor="mm")
        masks.append(np.asarray(img, dtype=np.float32) / 255.0)
    return np.stack(masks, axis=0)  # (chars, CELL, CELL)


def source_frame(img, phase, progress):
    """Return a 16:9 crop with a breathing zoom and moving water."""
    sw, sh = img.size
    base_h = int(sw * 9 / 16)
    top = (sh - base_h) // 2
    zoom = 1.0 + 0.035 * (1 - math.cos(progress * math.pi * 2))
    cw = int(sw / zoom)
    ch = int(base_h / zoom)
    x0 = (sw - cw) // 2
    y0 = top + (base_h - ch) // 2
    arr = np.asarray(img.crop((x0, y0, x0 + cw, y0 + ch)), dtype=np.uint8)

    # water: lower third shifts sideways in a travelling wave
    start = int(arr.shape[0] * 0.62)
    out = arr.copy()
    for row in range(start, arr.shape[0]):
        depth = (row - start) / max(1, arr.shape[0] - start)
        shift = int(round(math.sin(row * 0.14 + phase * math.pi * 2) * 3 * depth))
        if shift:
            out[row] = np.roll(arr[row], shift, axis=0)
    return Image.fromarray(out)


def render(img, atlas, phase, progress):
    small = source_frame(img, phase, progress).resize((GW, GH), Image.Resampling.BOX)
    px = np.asarray(small, dtype=np.float32)
    lum = 0.299 * px[:, :, 0] + 0.587 * px[:, :, 1] + 0.114 * px[:, :, 2]
    idx = np.clip((lum / 255.0 * (len(RAMP) - 1)).astype(np.int32), 0, len(RAMP) - 1)

    masks = atlas[idx]                                   # GH, GW, CELL, CELL
    colors = np.clip(px * 1.3 + 16, 0, 255)               # GH, GW, 3
    pixels = colors[:, :, None, None, :] * masks[:, :, :, :, None]

    grid = pixels.transpose(0, 2, 1, 3, 4).reshape(GH * CELL, GW * CELL, 3)
    background = np.zeros((H, W, 3), dtype=np.float32)
    background[: GH * CELL, : GW * CELL] = grid
    return np.clip(background, 0, 255).astype(np.uint8)


def main():
    img = Image.open(SRC).convert("RGB")
    atlas = glyph_atlas()

    first = render(img, atlas, 0.0, 0.0)
    Image.fromarray(first).save(POSTER)

    cmd = [
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24",
        "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
        "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "22",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        str(OUT),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for n in range(FRAMES):
        p = n / FRAMES
        frame = render(img, atlas, p, p)
        proc.stdin.write(frame.tobytes())
        if n % 48 == 0:
            print(f"frame {n}/{FRAMES}", flush=True)
    proc.stdin.close()
    proc.wait()
    print("wrote", OUT, os.path.getsize(OUT), "bytes")


if __name__ == "__main__":
    main()
