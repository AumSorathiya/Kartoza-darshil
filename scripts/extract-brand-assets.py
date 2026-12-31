"""Extract the KARTOZA wordmark and KZ monogram from the supplied brand sheet.

Usage:  python scripts/extract-brand-assets.py
Source: D:\\darshil\\logo.png (brand sheet, 2688x1512)
Output: public/brand/*.png, app/icon.png, app/apple-icon.png, app/favicon.ico
The wordmark is lifted pixel-for-pixel from the sheet as an alpha matte, so the
letterforms are never redrawn, stretched or re-typeset.
"""
from __future__ import annotations

import os
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SOURCE = Path(os.environ.get("KARTOZA_BRAND_SHEET", r"D:\darshil\logo.png"))
BRAND_DIR = ROOT / "public" / "brand"
APP_DIR = ROOT / "src" / "app"

CHARCOAL = np.array([37, 43, 40], dtype=np.float32)   # #252B28
IVORY = np.array([247, 245, 239], dtype=np.float32)   # #F7F5EF


def find_tiles(img: Image.Image):
    """Return bounding boxes of the dark logo tiles using darkness projection."""
    arr = np.asarray(img.convert("RGB"), dtype=np.float32)
    # 'Darkness' = how far below a light paper tone each pixel is.
    lum = arr @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    dark = lum < 120
    return dark


def bbox_of(mask: np.ndarray, x0, y0, x1, y1, pad=0):
    sub = mask[y0:y1, x0:x1]
    ys, xs = np.where(sub)
    if len(xs) == 0:
        raise ValueError("no dark pixels in region")
    return (x0 + int(xs.min()) - pad, y0 + int(ys.min()) - pad,
            x0 + int(xs.max()) + 1 + pad, y0 + int(ys.max()) + 1 + pad)


def alpha_matte(crop_rgb: np.ndarray, bg_lum: float = 236.0, ink_lum: float = 42.0) -> np.ndarray:
    """Convert dark text on a light paper tone into a soft alpha matte."""
    lum = crop_rgb @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    # Local paper tone is slightly uneven; normalise against a blurred surround.
    a = (bg_lum - lum) / (bg_lum - ink_lum)
    a = np.clip(a, 0.0, 1.0)
    # Remove paper grain: anything lighter than ~8% ink is paper, >92% is solid ink.
    lo, hi = 0.10, 0.88
    a = np.clip((a - lo) / (hi - lo), 0.0, 1.0)
    # smoothstep for crisp anti-aliased edges
    return a * a * (3 - 2 * a)


def save_tinted(alpha: np.ndarray, rgb: np.ndarray, path: Path, trim: bool = True) -> tuple[int, int]:
    if trim:
        ys, xs = np.where(alpha > 0.03)
        if len(xs):
            alpha = alpha[max(0, ys.min() - 2): ys.max() + 3, max(0, xs.min() - 2): xs.max() + 3]
    h, w = alpha.shape
    out = np.zeros((h, w, 4), dtype=np.uint8)
    out[..., 0] = int(rgb[0])
    out[..., 1] = int(rgb[1])
    out[..., 2] = int(rgb[2])
    out[..., 3] = np.round(alpha * 255).astype(np.uint8)
    path.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(out, "RGBA").save(path, optimize=True)
    return w, h


def main() -> None:
    if not SOURCE.exists():
        raise SystemExit(f"Brand sheet not found at {SOURCE}. Set KARTOZA_BRAND_SHEET.")
    sheet = Image.open(SOURCE).convert("RGB")
    W, H = sheet.size
    print(f"Brand sheet: {W}x{H}")
    dark = find_tiles(sheet)
    arr = np.asarray(sheet, dtype=np.float32)

    # --- 1. Wordmark (top-left tile, word only, no tagline) -----------------
    # The top-left tile is ~42% of the sheet width and ~46% of its height.
    tile_x1, tile_y1 = int(W * 0.42), int(H * 0.46)
    # Find rows containing dark ink so the wordmark can be separated from the tagline.
    row_has_ink = dark[:tile_y1, :tile_x1].sum(axis=1) > 6
    runs = []
    start = None
    for y, v in enumerate(row_has_ink):
        if v and start is None:
            start = y
        elif not v and start is not None:
            runs.append((start, y))
            start = None
    if start is not None:
        runs.append((start, tile_y1))
    # Merge runs separated by tiny gaps (crossbars / dot overlaps)
    merged = []
    for r in runs:
        if merged and r[0] - merged[-1][1] < 12:
            merged[-1] = (merged[-1][0], r[1])
        else:
            merged.append(r)
    print("ink runs in wordmark tile:", merged)
    # The wordmark is the tallest run; the tagline is the shorter run beneath it.
    wordmark_run = max(merged, key=lambda r: r[1] - r[0])
    wy0, wy1 = wordmark_run
    bx0, _, bx1, _ = bbox_of(dark, 0, wy0, tile_x1, wy1, pad=10)
    wy0p, wy1p = max(0, wy0 - 10), min(H, wy1 + 10)
    crop = arr[wy0p:wy1p, bx0:bx1]
    # Paper tone measured from the crop border.
    border = np.concatenate([crop[:6].reshape(-1, 3), crop[-6:].reshape(-1, 3)])
    bg_lum = float(np.median(border @ np.array([0.299, 0.587, 0.114], dtype=np.float32)))
    ink_lum = float(np.percentile(crop @ np.array([0.299, 0.587, 0.114], dtype=np.float32), 1))
    print(f"wordmark crop {bx1 - bx0}x{wy1p - wy0p}, paper lum {bg_lum:.1f}, ink lum {ink_lum:.1f}")
    alpha = alpha_matte(crop, bg_lum=bg_lum, ink_lum=ink_lum)
    w, h = save_tinted(alpha, CHARCOAL, BRAND_DIR / "kartoza-wordmark.png")
    save_tinted(alpha, IVORY, BRAND_DIR / "kartoza-wordmark-light.png")
    print(f"saved wordmark {w}x{h}")

    # --- 2. Tagline (the run directly below the wordmark) -------------------
    lower = [r for r in merged if r[0] > wy1 - 2]
    if lower:
        ty0, ty1 = lower[0]
        tx0, _, tx1, _ = bbox_of(dark, 0, ty0, tile_x1, ty1, pad=10)
        tcrop = arr[max(0, ty0 - 8): min(H, ty1 + 8), tx0:tx1]
        border = np.concatenate([tcrop[:4].reshape(-1, 3), tcrop[-4:].reshape(-1, 3)])
        tbg = float(np.median(border @ np.array([0.299, 0.587, 0.114], dtype=np.float32)))
        tink = float(np.percentile(tcrop @ np.array([0.299, 0.587, 0.114], dtype=np.float32), 2))
        talpha = alpha_matte(tcrop, bg_lum=tbg, ink_lum=tink)
        tw, th = save_tinted(talpha, CHARCOAL, BRAND_DIR / "kartoza-tagline.png")
        save_tinted(talpha, IVORY, BRAND_DIR / "kartoza-tagline-light.png")
        print(f"saved tagline {tw}x{th}")

    # --- 3. KZ circle monogram (left tile of the second row) ----------------
    rx0, ry0, rx1, ry1 = 0, int(H * 0.49), int(W * 0.25), int(H * 0.76)
    # Find the dark circle: use a threshold well below the ivory tile.
    lum_all = arr @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    circle_mask = lum_all[ry0:ry1, rx0:rx1] < 120
    ys, xs = np.where(circle_mask)
    cx0, cx1 = rx0 + xs.min(), rx0 + xs.max() + 1
    cy0, cy1 = ry0 + ys.min(), ry0 + ys.max() + 1
    print("monogram bounds:", cx0, cy0, cx1, cy1, "size", cx1 - cx0, cy1 - cy0)
    # Use a square crop centred on the circle bounds.
    side = max(cx1 - cx0, cy1 - cy0)
    ccx, ccy = (cx0 + cx1) / 2, (cy0 + cy1) / 2
    m = int(side * 0.02)
    box = (int(round(ccx - side / 2 - m)), int(round(ccy - side / 2 - m)),
           int(round(ccx + side / 2 + m)), int(round(ccy + side / 2 + m)))
    icon = sheet.crop(box)
    # Re-colour the badge into exact brand tokens: charcoal disc, ivory KZ.
    icon_arr = np.asarray(icon.convert("RGB"), dtype=np.float32)
    icon_lum = icon_arr @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    # Soft alpha for the disc edge: inside the disc is dark, outside is paper.
    disc_a = np.clip((170.0 - icon_lum) / 110.0, 0.0, 1.0)
    disc_a = disc_a * disc_a * (3 - 2 * disc_a)
    # Within the disc, the KZ mark is ivory. Distance from charcoal decides ink vs paper.
    # Compose: charcoal disc, KZ in ivory where the circle mask is present and luminance is high.
    # Build a clean render at 1024px from the source crop.
    icon_big = icon.convert("RGB").resize((1024, 1024), Image.LANCZOS)
    ib = np.asarray(icon_big, dtype=np.float32)
    ilum = ib @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    yy, xx = np.mgrid[0:1024, 0:1024]
    c = 511.5
    r = 512 * 0.985
    dist = np.sqrt((xx - c) ** 2 + (yy - c) ** 2)
    disc = np.clip((r - dist) / 2.0 + 0.5, 0.0, 1.0)
    # KZ letters: light pixels inside the disc (normalised so the disc edge isn't counted).
    inner = dist < (r - 8)
    kz = np.clip((ilum - 75.0) / (205.0 - 75.0), 0.0, 1.0)
    kz = kz * kz * (3 - 2 * kz) * inner
    out = np.zeros((1024, 1024, 4), dtype=np.float32)
    for ch in range(3):
        out[..., ch] = CHARCOAL[ch] * (1 - kz) + IVORY[ch] * kz
    out[..., 3] = disc * 255.0
    icon_png = Image.fromarray(np.round(out).astype(np.uint8), "RGBA")
    BRAND_DIR.mkdir(parents=True, exist_ok=True)
    icon_png.resize((512, 512), Image.LANCZOS).save(BRAND_DIR / "kartoza-icon.png", optimize=True)
    print("saved monogram icon 512x512")

    # --- 4. App icons -------------------------------------------------------
    APP_DIR.mkdir(parents=True, exist_ok=True)
    # Browser favicon: charcoal disc with KZ on transparent (crisp at 16-48px).
    icon_png.resize((64, 64), Image.LANCZOS).save(APP_DIR / "icon.png", optimize=True)
    # Apple touch icon: ivory backdrop so the badge sits comfortably on home screens.
    apple = Image.new("RGBA", (180, 180), (247, 245, 239, 255))
    badge = icon_png.resize((120, 120), Image.LANCZOS)
    apple.alpha_composite(badge, (30, 30))
    apple.convert("RGB").save(APP_DIR / "apple-icon.png", optimize=True)
    # Multi-size favicon.ico
    ico_sizes = [(16, 16), (32, 32), (48, 48)]
    icon_png.save(APP_DIR / "favicon.ico", sizes=ico_sizes)
    # Also keep a 512px PNG for order/customer interfaces & email templates.
    print("saved app icons")

    # --- 5. Packaging reference -> optimised JPG for the website ------------
    packaging_src = Path(r"D:\darshil\branding.png")
    if packaging_src.exists():
        img_dir = ROOT / "public" / "images" / "brand"
        img_dir.mkdir(parents=True, exist_ok=True)
        pack = Image.open(packaging_src).convert("RGB")
        pack = pack.resize((2200, round(2200 * pack.height / pack.width)), Image.LANCZOS)
        pack.save(img_dir / "kartoza-packaging.jpg", quality=86, optimize=True, progressive=True)
        print("saved packaging image", pack.size)


if __name__ == "__main__":
    main()
