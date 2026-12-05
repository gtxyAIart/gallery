#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 images/ 里的原图压成 WebP 缩略图和大图，并生成 images.manifest.js

用法：
    pip install pillow
    python tools/optimize.py

做了什么：
    原图 images/neon-rain.jpg（2048×2048）
      → images/thumbs/neon-rain-400.webp   列表卡片用（手机）
      → images/thumbs/neon-rain-800.webp   列表卡片用（高分屏）
      → images/view/neon-rain.webp         详情页用（最长边 1600）
      → images/full/neon-rain.webp         灯箱大图（最长边 2400）
    并写出 images.manifest.js，页面靠它自动挑尺寸。

原图不会被改动或删除，随便留着。
"""

import argparse
import json
import sys
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    sys.exit("缺少 Pillow，先运行：pip install pillow")

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "images"
THUMB_DIR = IMG_DIR / "thumbs"
VIEW_DIR = IMG_DIR / "view"
FULL_DIR = IMG_DIR / "full"
MANIFEST = ROOT / "images.manifest.js"

EXTS = {".jpg", ".jpeg", ".png", ".webp"}
THUMB_WIDTHS = (400, 800)
VIEW_MAX = 1600
FULL_MAX = 2400

# AI 生成内容的隐式标识：写进图片文件的 EXIF，作为显式角标之外的补充
AI_SOFTWARE = "AI-generated"
AI_DESC = "AI-generated content"


def flatten(im):
    """统一转成 RGB；带透明通道的铺白底，避免变黑。"""
    if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
        im = im.convert("RGBA")
        bg = Image.new("RGB", im.size, (255, 255, 255))
        bg.paste(im, mask=im.split()[-1])
        return bg
    return im.convert("RGB")


def resize_to_width(im, width):
    w, h = im.size
    width = min(width, w)
    if width == w:
        return im, w, h
    height = max(1, round(h * width / w))
    return im.resize((width, height), Image.LANCZOS), width, height


def resize_to_max(im, longest):
    w, h = im.size
    scale = min(1.0, longest / max(w, h))
    if scale >= 1.0:
        return im, w, h
    size = (max(1, round(w * scale)), max(1, round(h * scale)))
    return im.resize(size, Image.LANCZOS), size[0], size[1]


def save_webp(im, path, quality, mark_ai=True):
    path.parent.mkdir(parents=True, exist_ok=True)
    kwargs = {"quality": quality, "method": 6}
    if mark_ai:
        try:
            exif = Image.Exif()
            exif[0x0131] = AI_SOFTWARE   # Software
            exif[0x010E] = AI_DESC       # ImageDescription
            kwargs["exif"] = exif.tobytes()
        except Exception:
            pass
    im.save(path, "WEBP", **kwargs)
    return path.stat().st_size


def human(n):
    return f"{n / 1024:.0f} KB" if n >= 1024 else f"{n} B"


def clean_dir(folder, keep_names):
    """删掉已经不对应任何原图的派生文件，避免仓库里堆垃圾。"""
    if not folder.exists():
        return 0
    removed = 0
    for f in folder.glob("*.webp"):
        if f.name not in keep_names:
            f.unlink()
            removed += 1
    return removed


def main():
    ap = argparse.ArgumentParser(description="生成 WebP 派生图与 images.manifest.js")
    ap.add_argument("--quality", type=int, default=82, help="详情图与大图的质量，默认 82")
    ap.add_argument("--thumb-quality", type=int, default=78, help="缩略图质量，默认 78")
    ap.add_argument("--no-exif", action="store_true", help="不写入 AI 生成 EXIF 标识")
    args = ap.parse_args()

    if not IMG_DIR.exists():
        sys.exit(f"找不到 {IMG_DIR}，请先建好 images/ 目录并把作品放进去。")

    sources = sorted(
        f for f in IMG_DIR.iterdir()
        if f.is_file() and f.suffix.lower() in EXTS
    )

    if not sources:
        clean_dir(THUMB_DIR, set())
        clean_dir(VIEW_DIR, set())
        clean_dir(FULL_DIR, set())
        MANIFEST.write_text(
            "/* 本文件由 tools/optimize.py 自动生成，请勿手改。 */\n"
            "const IMG_MANIFEST = {};\n",
            encoding="utf-8",
        )
        print("images/ 里还没有图片，已清空派生文件和 manifest。")
        print("放好作品后重新运行：python tools/optimize.py")
        return

    manifest = {}
    thumb_keep, view_keep, full_keep = set(), set(), set()
    total_before = total_after = 0

    print(f"找到 {len(sources)} 张原图\n")

    for src in sources:
        try:
            with Image.open(src) as raw:
                raw.load()
                im = flatten(ImageOps.exif_transpose(raw))
        except Exception as e:
            print(f"  ! 跳过 {src.name}：{e}")
            continue

        stem = src.stem
        before = src.stat().st_size
        total_before += before

        entry = {"w": im.width, "h": im.height, "thumb": []}

        for w in THUMB_WIDTHS:
            out_im, ow, oh = resize_to_width(im, w)
            out = THUMB_DIR / f"{stem}-{ow}.webp"
            size = save_webp(out_im, out, args.thumb_quality, not args.no_exif)
            thumb_keep.add(out.name)
            total_after += size
            entry["thumb"].append([ow, out.relative_to(ROOT).as_posix()])

        out_im, _, _ = resize_to_max(im, VIEW_MAX)
        out = VIEW_DIR / f"{stem}.webp"
        total_after += save_webp(out_im, out, args.quality, not args.no_exif)
        view_keep.add(out.name)
        entry["view"] = out.relative_to(ROOT).as_posix()

        out_im, _, _ = resize_to_max(im, FULL_MAX)
        out = FULL_DIR / f"{stem}.webp"
        total_after += save_webp(out_im, out, args.quality + 3, not args.no_exif)
        full_keep.add(out.name)
        entry["full"] = out.relative_to(ROOT).as_posix()

        manifest[src.relative_to(ROOT).as_posix()] = entry
        print(f"  ✓ {src.name:<28} {im.width}×{im.height}  {human(before)} → 生成 4 个 WebP")

    clean_dir(THUMB_DIR, thumb_keep)
    clean_dir(VIEW_DIR, view_keep)
    clean_dir(FULL_DIR, full_keep)

    body = json.dumps(manifest, ensure_ascii=False, indent=2)
    MANIFEST.write_text(
        "/* 本文件由 tools/optimize.py 自动生成，请勿手改。\n"
        "   删掉也不影响页面，只是会退回直接加载原图。 */\n"
        f"const IMG_MANIFEST = {body};\n",
        encoding="utf-8",
    )

    print(f"\n派生图合计 {human(total_after)}（原图合计 {human(total_before)}）")
    print(f"已写出 {MANIFEST.name}，共 {len(manifest)} 条记录")
    print("\n现在把改动提交上去：")
    print("  git add -A && git commit -m \"压缩图片并生成 manifest\" && git push")


if __name__ == "__main__":
    main()
