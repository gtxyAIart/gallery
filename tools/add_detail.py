# -*- coding: utf-8 -*-
"""把「水印输出」里的预览拼图转成详情页用 webp（宽 2400，q=85）"""
import glob
import os
from PIL import Image, ImageOps

SRC = "C:/Users/dingjiahao/Desktop/水印输出"
OUT = "images"
MAP = {
    "344": "a-01", "345": "a-02", "346": "a-03", "347": "a-04", "348": "a-05",
    "349": "a-06", "350": "a-07", "351": "a-08", "352": "a-09",
    "357": "a-10", "358": "a-11",
    "353": "b-01", "354": "b-02", "355": "b-03", "356": "b-04",
}

for num, wid in MAP.items():
    hits = glob.glob(os.path.join(SRC, "*_%s_4_wm.jpg" % num))
    if not hits:
        print("MISS", num)
        continue
    src = hits[0]
    im = Image.open(src)
    im.load()
    im = ImageOps.exif_transpose(im).convert("RGB")
    w, h = im.size
    if w > 2400:
        im = im.resize((2400, max(1, round(h * 2400 / w))), Image.LANCZOS)
    exif = Image.Exif()
    exif[0x0131] = "AI-generated"
    exif[0x010E] = "AI-generated content"
    dst = os.path.join(OUT, "%s-detail.webp" % wid)
    im.save(dst, "WEBP", quality=85, method=6, exif=exif.tobytes())
    print("%-16s %-8s %s -> %dx%d  %d KB" % (os.path.basename(src), wid, "", im.width, im.height, os.path.getsize(dst) // 1024))
