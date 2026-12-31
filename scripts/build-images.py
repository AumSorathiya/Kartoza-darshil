"""Build KARTOZA's demo photography set from licensed Pexels photos.

The curated IDs below are the exact photos used on the site. Pexels photos are
free to use under the Pexels License (https://www.pexels.com/license/).
Replace these with KARTOZA's own product photography before launch: keep the
same file paths and nothing else needs to change.

Usage:  python scripts/build-images.py [--only-products] [--only-editorial]
"""
from __future__ import annotations

import io
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
HERE = ROOT / "scripts" / "stock"
ORIGINALS = HERE / "originals"
PUBLIC = ROOT / "public" / "images"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
CDN = "https://images.pexels.com/photos/{id}/pexels-photo-{id}.jpeg?auto=compress&cs=tinysrgb&w={w}"

# ---------------------------------------------------------------- editorial --
# (output path, pexels id, width, height, focus x, focus y)
EDITORIAL = [
    ("editorial/hero.jpg", "28844461", 1200, 1500, 0.50, 0.40),
    ("editorial/department-pet.jpg", "41029495", 1200, 1500, 0.46, 0.46),
    ("editorial/department-auto.jpg", "14973526", 1200, 1500, 0.46, 0.56),
    ("editorial/travel.jpg", "2622123", 1600, 1200, 0.50, 0.50),
    ("editorial/about-dog-window.jpg", "17984200", 1200, 1500, 0.50, 0.44),
    ("editorial/og-photo.jpg", "28844461", 1000, 1260, 0.50, 0.40),
]

# ----------------------------------------------------------------- products --
# Each tuple: (slug, [(pexels id, focus x, focus y), ...]) -> 01.jpg, 02.jpg ...
PRODUCTS: dict[str, list[tuple[str, float, float]]] = {
    "waterproof-dog-car-seat-cover": [
        ("28844399", 0.50, 0.50), ("16262287", 0.50, 0.42), ("28844396", 0.50, 0.50), ("7704842", 0.50, 0.50),
    ],
    "reusable-pet-hair-remover": [("6865187", 0.50, 0.50), ("6865186", 0.50, 0.50), ("6865185", 0.50, 0.45)],
    "portable-dog-water-bottle": [
        ("31008342", 0.55, 0.50), ("16603121", 0.50, 0.45), ("40046823", 0.50, 0.45), ("4873126", 0.50, 0.50),
    ],
    "washable-snuffle-mat": [("7117593", 0.50, 0.50), ("11110982", 0.50, 0.50), ("12866880", 0.50, 0.42)],
    "silicone-lick-mat": [("7086033", 0.50, 0.42), ("36942746", 0.50, 0.50), ("5149346", 0.50, 0.50)],
    "pet-grooming-brush": [
        ("8498858", 0.50, 0.45), ("9986355", 0.50, 0.45), ("8498857", 0.50, 0.50), ("4148879", 0.50, 0.45),
    ],
    "adjustable-dog-walking-leash": [
        ("18178287", 0.50, 0.45), ("16872856", 0.50, 0.45), ("16420806", 0.50, 0.45), ("15316453", 0.50, 0.45),
    ],
    "portable-pet-travel-organizer": [
        ("3981763", 0.50, 0.50), ("35651203", 0.50, 0.50), ("8473674", 0.50, 0.50), ("4445456", 0.50, 0.50),
    ],
    "car-seat-gap-organizer": [
        ("12190248", 0.45, 0.50), ("17339319", 0.50, 0.50), ("37663094", 0.50, 0.50), ("37655520", 0.50, 0.50),
    ],
    "car-trunk-storage-organizer": [("17000836", 0.50, 0.50), ("30562920", 0.50, 0.50), ("8728409", 0.50, 0.50)],
    "car-interior-cleaning-brush-kit": [
        ("31389821", 0.50, 0.45), ("5233285", 0.50, 0.50), ("6873185", 0.50, 0.50), ("6873015", 0.50, 0.50),
    ],
    "car-seat-back-organizer": [
        ("30563035", 0.50, 0.50), ("30563032", 0.50, 0.50), ("30563031", 0.50, 0.50), ("30563011", 0.50, 0.50),
    ],
    "car-sunshade": [("6877454", 0.50, 0.42), ("14077893", 0.50, 0.50), ("33713198", 0.50, 0.50)],
    "car-console-storage-organizer": [
        ("27138953", 0.50, 0.50), ("28957935", 0.50, 0.50), ("8886296", 0.50, 0.50), ("37663094", 0.50, 0.50),
    ],
    "microfiber-car-cleaning-kit": [
        ("4218867", 0.50, 0.50), ("4218861", 0.50, 0.50), ("7154632", 0.50, 0.50), ("20042048", 0.50, 0.50),
    ],
    "compact-car-storage-accessories": [
        ("14973526", 0.46, 0.56), ("9520550", 0.50, 0.50), ("193024", 0.50, 0.50), ("6877454", 0.50, 0.42),
    ],
    "dog-car-travel-accessories": [
        ("8473674", 0.50, 0.50), ("35651203", 0.50, 0.50), ("4445456", 0.50, 0.50), ("30463494", 0.50, 0.50),
    ],
    "portable-pet-water-accessories": [("8132361", 0.50, 0.50), ("40606622", 0.50, 0.45), ("10829810", 0.50, 0.50)],
    "car-travel-organizers": [
        ("30563032", 0.50, 0.50), ("30563031", 0.50, 0.50), ("30563011", 0.50, 0.50), ("30563035", 0.50, 0.50),
    ],
    "everyday-road-trip-essentials": [
        ("4173100", 0.50, 0.50), ("9476491", 0.50, 0.50), ("5988831", 0.50, 0.50), ("14688693", 0.50, 0.40),
    ],
}


def fetch_original(pid: str) -> Path:
    path = ORIGINALS / f"{pid}.jpg"
    if path.exists() and path.stat().st_size > 10_000:
        return path
    ORIGINALS.mkdir(parents=True, exist_ok=True)
    last = None
    for width in (2000, 1600, 1200):
        try:
            req = urllib.request.Request(CDN.format(id=pid, w=width), headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                raw = r.read()
            im = Image.open(io.BytesIO(raw)).convert("RGB")
            im.save(path, quality=92)
            return path
        except Exception as exc:  # noqa: BLE001
            last = exc
    raise RuntimeError(f"could not download {pid}: {last}")


def crop_resize(im: Image.Image, w: int, h: int, fx: float, fy: float, upscale: bool = True) -> Image.Image:
    """Cover-crop to w:h around a focal point, then LANCZOS resize."""
    src_w, src_h = im.size
    target = w / h
    if src_w / src_h > target:  # source wider -> crop width
        new_w = int(round(src_h * target))
        x0 = int(round((src_w - new_w) * fx))
        x0 = max(0, min(src_w - new_w, x0))
        box = (x0, 0, x0 + new_w, src_h)
    else:  # source taller -> crop height
        new_h = int(round(src_w / target))
        y0 = int(round((src_h - new_h) * fy))
        y0 = max(0, min(src_h - new_h, y0))
        box = (0, y0, src_w, y0 + new_h)
    out = im.crop(box)
    if out.size != (w, h):
        out = out.resize((w, h), Image.LANCZOS)
    return out


def save_jpg(im: Image.Image, out: Path, quality: int = 82) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out, "JPEG", quality=quality, optimize=True, progressive=True, subsampling=1)


def load(pid: str) -> Image.Image:
    return Image.open(fetch_original(pid)).convert("RGB")


def build_editorial() -> None:
    for rel, pid, w, h, fx, fy in EDITORIAL:
        im = crop_resize(load(pid), w, h, fx, fy)
        save_jpg(im, PUBLIC / rel, 84)
        print("editorial", rel, im.size)


def build_products() -> None:
    for slug, entries in PRODUCTS.items():
        for i, (pid, fx, fy) in enumerate(entries, start=1):
            im = crop_resize(load(pid), 1200, 1200, fx, fy)
            save_jpg(im, PUBLIC / "products" / slug / f"{i:02d}.jpg", 82)
        print("product", slug, len(entries), "images")


def build_og() -> None:
    """1200x630 Open Graph card: ivory panel + wordmark + hero photograph."""
    W, H = 1200, 630
    ivory = (247, 245, 239)
    charcoal = (37, 43, 40)
    earth = (167, 124, 89)
    sand = (233, 221, 201)
    card = Image.new("RGB", (W, H), ivory)
    draw = ImageDraw.Draw(card)
    # Right-hand photographic panel
    photo = Image.open(PUBLIC / "editorial" / "hero.jpg").convert("RGB")
    right_w = 470
    panel = crop_resize(photo, right_w, H, 0.5, 0.36)
    card.paste(panel, (W - right_w, 0))
    # Warm sand hairline separating panels
    draw.rectangle([W - right_w - 10, 0, W - right_w, H], fill=sand)
    # Wordmark (supplied mark, extracted from the brand sheet)
    mark = Image.open(ROOT / "public" / "brand" / "kartoza-wordmark.png").convert("RGBA")
    mark_w = 470
    mark_h = round(mark.height * mark_w / mark.width)
    mark = mark.resize((mark_w, mark_h), Image.LANCZOS)
    x = 84
    y = 250
    card.paste(mark, (x, y), mark)
    # Tagline image (from the brand sheet)
    tag = Image.open(ROOT / "public" / "brand" / "kartoza-tagline.png").convert("RGBA")
    tag_w = 330
    tag_h = round(tag.height * tag_w / tag.width)
    tag = tag.resize((tag_w, tag_h), Image.LANCZOS)
    card.paste(tag, (x + 4, y + mark_h + 26), tag)
    # Small accent rule
    draw.rectangle([x, 170, x + 54, 173], fill=earth)
    draw.text((x + 68, 161), "PET   ·   AUTO   ·   TRAVEL", fill=(66, 72, 68))
    card.save(ROOT / "public" / "og-image.jpg", "JPEG", quality=88, optimize=True, progressive=True)
    print("og-image saved")


def main() -> None:
    build_editorial()
    build_og()
    if "--only-editorial" not in sys.argv:
        build_products()
    # Contact sheet of every product primary image for a quick visual QA pass.
    slugs = list(PRODUCTS.keys())
    cols = 5
    cell = 260
    rows = (len(slugs) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell, rows * (cell + 26)), (245, 242, 235))
    d = ImageDraw.Draw(sheet)
    for n, slug in enumerate(slugs):
        p = PUBLIC / "products" / slug / "01.jpg"
        if not p.exists():
            continue
        im = Image.open(p).resize((cell - 8, cell - 8), Image.LANCZOS)
        x = (n % cols) * cell + 4
        y = (n // cols) * (cell + 26) + 4
        sheet.paste(im, (x, y))
        d.text((x + 4, y + cell - 2), slug[:36], fill=(37, 43, 40))
    out = HERE / "sheets" / "final-products.jpg"
    sheet.save(out, quality=85)
    print("final sheet:", out)


if __name__ == "__main__":
    main()
