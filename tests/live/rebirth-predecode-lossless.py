"""Research only: try same-resolution lossless WebP without losing RGBA data."""
import hashlib, json, sys
from pathlib import Path
from PIL import Image, features
assert features.check('webp'), "Pillow needs libwebp"
root,out=map(Path,sys.argv[1:3]);out.mkdir(parents=True,exist_ok=True)
for relative in ('assets/dylan_adult_rabbit_8x8_transparent.png','assets/merchant/merchant-complete.png'):
    src=root/relative; target=out/(src.stem+'.lossless.webp')
    with Image.open(src) as im:
        color=im.info.get('icc_profile')
        source_mode=im.mode
        raw=im.convert('RGBA')
        meta={'icc_profile':color} if color else {}
        raw.save(target,'WEBP',lossless=True,method=6,exact=True,**meta)
        digest=hashlib.sha256(raw.tobytes()).hexdigest()
    with Image.open(target) as test:
        test=test.convert('RGBA')
        same=raw.size==test.size and digest==hashlib.sha256(test.tobytes()).hexdigest()
    print(json.dumps(dict(file=relative,size=raw.size,mode=source_mode,srcBytes=src.stat().st_size,trialBytes=target.stat().st_size,pillowRGBAEqual=same,sourceHasICC=bool(color),rgba=digest)))
