"""Make an offline alpha-support index for the exact Patch 179 atlas.

Research only. The index contains no user save data and does not change
the image or the production renderer. Requires Pillow.
"""
from pathlib import Path
import hashlib
import json
import sys
from PIL import Image

p = Path("assets/haigen-trails.webp")
image = Image.open(p)
assert image.size == (2600, 2600)
alpha = image.getchannel("A")
step = 16
rows = []
for y in range(0, image.height, step):
    row = []
    for x in range(0, image.width, step):
        b = alpha.crop((x, y, min(x+step, image.width), min(y+step, image.height))).getbbox()
        if b:
            row.append([x+b[0], y+b[1], x+b[2], y+b[3]])
    rows.append(row)
out = Path(sys.argv[1])
out.write_text(json.dumps({"sha": hashlib.sha256(p.read_bytes()).hexdigest(),
                           "step": step, "rows": rows}, separators=(",", ":")))
