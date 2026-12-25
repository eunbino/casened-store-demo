#!/usr/bin/env python3
"""Crop the generated studio shots to 4:5 product cards and export WebP."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "raw-img"
OUT = ROOT / "public" / "images"
OUT.mkdir(parents=True, exist_ok=True)

CARD = (800, 1000)  # 4:5


def crop_ratio(im: Image.Image, ratio: float, cx: float = 0.5) -> Image.Image:
    w, h = im.size
    target_w = w
    target_h = int(round(w / ratio))
    if target_h > h:
        target_h = h
        target_w = int(round(h * ratio))
    left = int(round(w * cx - target_w / 2))
    left = max(0, min(w - target_w, left))
    top = (h - target_h) // 2
    return im.crop((left, top, left + target_w, top + target_h))


def main() -> None:
    report = []
    for src in sorted(RAW.glob("p-*.png")):
        im = Image.open(src).convert("RGB")
        im = crop_ratio(im, 4 / 5).resize(CARD, Image.LANCZOS)
        dst = OUT / (src.stem + ".webp")
        im.save(dst, "WEBP", quality=74, method=6)
        report.append((dst.name, dst.stat().st_size))

    hero = Image.open(RAW / "hero.png").convert("RGB")
    wide = hero.resize((1280, round(1280 * hero.height / hero.width)), Image.LANCZOS)
    dst = OUT / "hero.webp"
    wide.save(dst, "WEBP", quality=68, method=6)
    report.append((dst.name, dst.stat().st_size))

    # Tall crop of the hero for the mobile first screen (4:5, subject on the right)
    tall = crop_ratio(hero, 4 / 5, cx=0.6).resize((800, 1000), Image.LANCZOS)
    dst = OUT / "hero-mobile.webp"
    tall.save(dst, "WEBP", quality=68, method=6)
    report.append((dst.name, dst.stat().st_size))

    for name, size in report:
        print(f"{name:48s} {size/1024:7.1f} KB")


if __name__ == "__main__":
    main()
