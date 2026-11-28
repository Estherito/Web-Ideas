#!/usr/bin/env python3
"""Generate monochrome PLACEHOLDER artwork for the CHIWIQ parallax prototype.

Everything is drawn procedurally (numpy + Pillow): no AI generation, no credits.
Each image is stamped with its asset id and pixel size so the creative team can
see exactly which file replaces it. Output matches ASSET_SPEC.md and
assets/manifest.json (same paths, names and dimensions, at reduced size where the
spec allows, see ASSET_SPEC.md section 2).

Usage:  python3 tools/make_placeholders.py            (from prototype/parallax)
"""
from __future__ import annotations

import json
import math
import os
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
RNG = np.random.default_rng(7)

# Placeholder sizes. Production sizes are in ASSET_SPEC.md (2x these for layers).
DESK = (1920, 1080)
MOB = (1080, 1920)
SEQ_TIERS = {"1600": (1600, 900), "900": (900, 1600)}  # desktop landscape, mobile portrait
SEQ_FRAMES = 96


# ----------------------------------------------------------------- helpers
def font(size: int):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", "/usr/share/fonts/dejavu/DejaVuSansMono.ttf"):
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def grain(a: np.ndarray, amount=6.0) -> np.ndarray:
    return a + RNG.normal(0, amount, a.shape[:2])[..., None] if a.ndim == 3 else a + RNG.normal(0, amount, a.shape)


def vgrad(w, h, top, bottom, gamma=1.0):
    t = np.linspace(0, 1, h)[:, None] ** gamma
    return np.repeat(top + (bottom - top) * t, w, axis=1)


def soft_disc(w, h, cx, cy, r, feather):
    y, x = np.mgrid[0:h, 0:w]
    d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2)
    return np.clip(1 - (d - r) / feather, 0, 1)


def to_l(a):
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "L")


def stamp(img: Image.Image, text: str):
    d = ImageDraw.Draw(img)
    s = max(14, img.width // 90)
    f = font(s)
    pad = s
    box = d.textbbox((0, 0), text, font=f)
    w, h = box[2] - box[0], box[3] - box[1]
    x, y = pad, img.height - h - pad * 2
    if img.mode == "LA" or img.mode == "RGBA":
        d.rectangle([x - 6, y - 6, x + w + 6, y + h + 8], fill=(0, 255) if img.mode == "LA" else (0, 0, 0, 255))
        d.text((x, y), text, font=f, fill=(255, 255) if img.mode == "LA" else (255, 255, 255, 255))
    elif img.mode == "RGB":
        d.rectangle([x - 6, y - 6, x + w + 6, y + h + 8], fill=(0, 0, 0))
        d.text((x, y), text, font=f, fill=(255, 255, 255))
    else:
        d.rectangle([x - 6, y - 6, x + w + 6, y + h + 8], fill=0)
        d.text((x, y), text, font=f, fill=255)
    return img


def save(img: Image.Image, path: Path, quality=80):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, "WEBP", quality=quality, method=6)
    return path


def rgba_from(alpha: np.ndarray, value: np.ndarray | float):
    """Grayscale + alpha layer as an RGBA image (WebP alpha needs RGBA)."""
    v = np.broadcast_to(np.asarray(value, dtype=np.float64), alpha.shape)
    v = np.clip(v, 0, 255).astype(np.uint8)
    a = np.clip(alpha * 255, 0, 255).astype(np.uint8)
    return Image.fromarray(np.dstack([v, v, v, a]), "RGBA")


def skyline(w, h, base_y, min_h, max_h, min_w, max_w, seed, windows=False):
    """Alpha mask of a city skyline silhouette, plus a window-light map."""
    r = np.random.default_rng(seed)
    mask = Image.new("L", (w, h), 0)
    lights = Image.new("L", (w, h), 0)
    dm, dl = ImageDraw.Draw(mask), ImageDraw.Draw(lights)
    x = -r.integers(0, max_w)
    while x < w:
        bw = int(r.integers(min_w, max_w))
        bh = int(r.integers(min_h, max_h))
        top = base_y - bh
        dm.rectangle([x, top, x + bw, h], fill=255)
        if r.random() < 0.25:  # stepped roof
            dm.rectangle([x + bw * 0.2, top - bh * 0.12, x + bw * 0.8, top], fill=255)
        if r.random() < 0.15:  # mast
            dm.rectangle([x + bw * 0.48, top - bh * 0.3, x + bw * 0.52, top], fill=255)
        if windows:
            for wy in range(int(top + 10), base_y - 6, 14):
                for wx in range(int(x + 6), int(x + bw - 6), 12):
                    if r.random() < 0.18:
                        dl.rectangle([wx, wy, wx + 4, wy + 6], fill=int(r.integers(120, 230)))
        x += bw + int(r.integers(-4, 10))
    return np.asarray(mask, np.float64) / 255, np.asarray(lights, np.float64)


def person(draw: ImageDraw.ImageDraw, cx, base, height, fill=255):
    """A simple standing human silhouette (placeholder only)."""
    hd = height * 0.13
    sh = height * 0.26
    draw.ellipse([cx - hd / 2, base - height, cx + hd / 2, base - height + hd], fill=fill)
    neck = base - height + hd * 0.95
    draw.polygon([
        (cx - sh / 2, neck + height * 0.05), (cx + sh / 2, neck + height * 0.05),
        (cx + sh * 0.42, base - height * 0.47), (cx + sh * 0.3, base),
        (cx + sh * 0.06, base), (cx, base - height * 0.38), (cx - sh * 0.06, base),
        (cx - sh * 0.3, base), (cx - sh * 0.42, base - height * 0.47),
    ], fill=fill)
    draw.rectangle([cx - hd * 0.18, neck - 2, cx + hd * 0.18, neck + height * 0.06], fill=fill)


# ----------------------------------------------------------------- scene 01: layered parallax
def scene_layers_city(scene_id: str, size, tag: str, hour="dawn"):
    w, h = size
    out = {}
    horizon = int(h * (0.62 if w > h else 0.58))
    # L0 sky
    sky = vgrad(w, h, 28, 214, 0.85)
    sky += soft_disc(w, h, w * 0.66, horizon - h * 0.02, h * 0.06, h * 0.05) * 50
    sky += soft_disc(w, h, w * 0.66, horizon, h * 0.32, h * 0.4) * 30
    y = np.linspace(0, 1, h)[:, None]
    for i in range(5):  # soft cloud bands
        band = np.exp(-((y - (0.15 + i * 0.09)) ** 2) / 0.0012) * (12 + 6 * i)
        noise = np.repeat(np.sin(np.linspace(0, 9 + i, w) + i)[None, :] * 0.5 + 0.5, h, axis=0)
        sky += band * noise
    out["sky"] = stamp(to_l(grain(sky, 3)).convert("RGBA"), f"{scene_id}/{tag}/L0-sky · {w}x{h} · opaque")

    # L1 far skyline (light, hazy)
    m, _ = skyline(w, h, horizon, int(h * 0.05), int(h * 0.16), int(w * 0.02), int(w * 0.05), 11)
    m = np.asarray(to_l(m * 255).filter(ImageFilter.GaussianBlur(1.2)), np.float64) / 255
    out["far"] = stamp(rgba_from(m, 150), f"{scene_id}/{tag}/L1-far · {w}x{h} · alpha")

    # L2 mid buildings (darker, window lights)
    m2, lights = skyline(w, h, int(horizon + h * 0.08), int(h * 0.12), int(h * 0.34), int(w * 0.04), int(w * 0.09), 23, windows=True)
    val = 62 + lights * 0.7
    out["mid"] = stamp(rgba_from(m2, val), f"{scene_id}/{tag}/L2-mid · {w}x{h} · alpha")

    # L3 near rooftop + railing (darkest)
    img = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(img)
    roof = int(h * 0.84)
    d.polygon([(0, roof), (w, roof - h * 0.03), (w, h), (0, h)], fill=255)
    for i in range(0, w + 40, max(28, w // 40)):
        d.rectangle([i, roof - h * 0.07, i + 4, roof], fill=255)
    d.rectangle([0, roof - h * 0.075, w, roof - h * 0.065], fill=255)
    m3 = np.asarray(img, np.float64) / 255
    out["near"] = stamp(rgba_from(m3, 18), f"{scene_id}/{tag}/L3-near · {w}x{h} · alpha")

    # L4 subject (person looking at the horizon)
    img = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(img)
    ph = h * (0.42 if w > h else 0.32)
    person(d, w * (0.34 if w > h else 0.5), roof - h * 0.01, ph)
    m4 = np.asarray(img.filter(ImageFilter.GaussianBlur(0.8)), np.float64) / 255
    out["subject"] = stamp(rgba_from(m4, 8), f"{scene_id}/{tag}/L4-subject · {w}x{h} · alpha")

    # L5 foreground atmosphere (haze / grain), very light alpha
    haze = vgrad(w, h, 0.0, 0.35, 2.2)
    out["atmosphere"] = stamp(rgba_from(haze, 235), f"{scene_id}/{tag}/L5-atmosphere · {w}x{h} · alpha")
    return out


def scene_layers_open(scene_id: str, size, tag: str):
    """Closing scene: open sky, road to the horizon, group of people."""
    w, h = size
    out = {}
    horizon = int(h * 0.6)
    sky = vgrad(w, h, 245, 150, 1.4)
    sky -= soft_disc(w, h, w * 0.5, -h * 0.4, h * 0.6, h * 0.6) * 40
    out["sky"] = stamp(to_l(grain(sky, 3)).convert("RGBA"), f"{scene_id}/{tag}/L0-sky · {w}x{h} · opaque")

    y, x = np.mgrid[0:h, 0:w]
    land = (y > horizon).astype(np.float64)
    persp = np.clip((y - horizon) / (h - horizon), 0, 1)
    road = (np.abs(x - w / 2) < (w * 0.01 + persp * w * 0.35)).astype(np.float64) * land
    val = 70 - persp * 50 + road * 40
    out["land"] = stamp(rgba_from(land, val), f"{scene_id}/{tag}/L1-land · {w}x{h} · alpha")

    img = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(img)
    r = np.random.default_rng(5)
    n = 5 if w > h else 3
    for i in range(n):
        cx = w * (0.5 + (i - (n - 1) / 2) * (0.07 if w > h else 0.16)) + r.normal(0, w * 0.006)
        person(d, cx, h * 0.9, h * (0.26 + r.random() * 0.04))
    m = np.asarray(img.filter(ImageFilter.GaussianBlur(0.8)), np.float64) / 255
    out["subject"] = stamp(rgba_from(m, 12), f"{scene_id}/{tag}/L2-subject · {w}x{h} · alpha")
    return out


# ----------------------------------------------------------------- scene 02: image sequence
def render_corridor_frame(w, h, t):
    """Camera dollies down a colonnade toward bright light (t: 0..1)."""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float64)
    cx, cy = w / 2, h * 0.5
    f = min(w, h) * 0.9
    img = vgrad(w, h, 18, 34)
    cam_z = t * 9.0
    # far light at the end of the corridor
    end_z = 14.0 - cam_z
    glow = soft_disc(w, h, cx, cy, f * 0.9 / max(end_z, 0.6) * 0.6, f / max(end_z, 0.6) * 0.9)
    img = img + glow * (150 + t * 90)
    canvas = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), "L")
    d = ImageDraw.Draw(canvas)
    # floor & ceiling lines
    for k in range(1, 40):
        z = k * 0.5 - (cam_z % 0.5)
        if z <= 0.2:
            continue
        ys = cy + f * 0.9 / z
        yc = cy - f * 1.1 / z
        shade = int(np.clip(90 - z * 5, 20, 90))
        d.line([(0, ys), (w, ys)], fill=shade, width=1)
        d.line([(0, yc), (w, yc)], fill=max(10, shade - 30), width=1)
    # columns, far to near
    cols = []
    for k in range(0, 18):
        z = 1.0 + k * 1.0 - (cam_z % 1.0) - math.floor(cam_z) * 0 + (0 if k >= cam_z else 0)
        z = (k + 1) * 1.0 - cam_z
        if z <= 0.25 or z > 16:
            continue
        cols.append(z)
    for z in sorted(cols, reverse=True):
        s = f / z
        fog = np.clip(z / 14, 0, 1)
        shade = int(8 + fog * 70 + (1 - fog) * 5)
        for side in (-1, 1):
            x0 = cx + side * 1.15 * s
            d.rectangle([x0 - 0.12 * s, cy - 1.1 * s, x0 + 0.12 * s, cy + 0.9 * s], fill=shade)
            d.rectangle([x0 - 0.12 * s, cy - 1.1 * s, x0 + 0.12 * s, cy - 1.0 * s], fill=min(255, shade + 30))
    # a person standing in the light near the end
    zp = 12.0 - cam_z
    if zp > 0.6:
        s = f / zp
        person(d, cx, cy + 0.9 * s, 1.75 * s, fill=int(10 + np.clip(zp / 14, 0, 1) * 40))
    a = np.asarray(canvas, np.float64)
    a = grain(a, 4)
    return to_l(a)


def scene_sequence(scene_id: str):
    counts = {}
    for tier, (w, h) in SEQ_TIERS.items():
        for i in range(SEQ_FRAMES):
            t = i / (SEQ_FRAMES - 1)
            img = render_corridor_frame(w, h, t).convert("RGB")
            stamp(img, f"{scene_id}/{tier}/{i + 1:04d}.webp · {w}x{h} · frame {i + 1}/{SEQ_FRAMES}")
            save(img, ASSETS / "scenes" / scene_id / "frames" / tier / f"{i + 1:04d}.webp", quality=72)
        counts[tier] = {"count": SEQ_FRAMES, "width": w, "height": h}
    (ASSETS / "scenes" / scene_id / "frames" / "manifest.json").write_text(json.dumps({"tiers": counts}, indent=2))
    # poster = first frame of each tier
    for tier in SEQ_TIERS:
        Image.open(ASSETS / "scenes" / scene_id / "frames" / tier / "0001.webp").save(
            ASSETS / "scenes" / scene_id / f"poster-{'desktop' if tier == '1600' else 'mobile'}.webp", "WEBP", quality=70)


# ----------------------------------------------------------------- scene 03: depth map
def scene_depth(scene_id: str, size, tag: str):
    """A seated figure at a window: colour + matching depth map (white = near)."""
    w, h = size
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float64)
    # back wall with window light
    color = vgrad(w, h, 70, 40)
    win = ((np.abs(xx - w * 0.68) < w * 0.12) & (np.abs(yy - h * 0.38) < h * 0.22)).astype(np.float64)
    win = np.asarray(to_l(win * 255).filter(ImageFilter.GaussianBlur(6)), np.float64) / 255
    color = color + win * 170
    depth = np.full((h, w), 30.0)
    # floor
    floor = (yy > h * 0.78)
    color = np.where(floor, 30 + (yy - h * 0.78) / (h * 0.22) * 20, color)
    depth = np.where(floor, 40 + (yy - h * 0.78) / (h * 0.22) * 200, depth)
    # figure (head + torso) at mid depth, lit from the window side
    fig = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(fig)
    s = min(w, h)
    fx, fy = w * (0.38 if w > h else 0.45), h * 0.82
    d.ellipse([fx - s * 0.07, fy - s * 0.62, fx + s * 0.07, fy - s * 0.45], fill=255)
    d.polygon([(fx - s * 0.2, fy), (fx - s * 0.16, fy - s * 0.36), (fx - s * 0.05, fy - s * 0.44),
               (fx + s * 0.05, fy - s * 0.44), (fx + s * 0.16, fy - s * 0.36), (fx + s * 0.2, fy)], fill=255)
    fm = np.asarray(fig.filter(ImageFilter.GaussianBlur(1.5)), np.float64) / 255
    light = np.clip((xx - (fx - s * 0.2)) / (s * 0.4), 0, 1)  # lit from the right (window)
    color = color * (1 - fm) + fm * (12 + light * 120)
    fig_depth = np.asarray(fig.filter(ImageFilter.GaussianBlur(14)), np.float64) / 255
    depth = np.maximum(depth, fig_depth * 170)
    # foreground table edge (nearest)
    table = (yy > h * 0.88) & (xx < w * (0.7 if w > h else 0.9))
    color = np.where(table, 14, color)
    depth = np.where(table, 255, depth)
    color = grain(color, 4)
    c = stamp(to_l(color).convert("RGB"), f"{scene_id}/{tag}/color · {w}x{h}")
    dm = to_l(np.asarray(to_l(depth).filter(ImageFilter.GaussianBlur(2)), np.float64))
    dm = stamp(dm.convert("RGB"), f"{scene_id}/{tag}/depth · {w}x{h} · white=near")
    return {"color": c, "depth": dm}


# ----------------------------------------------------------------- main
def main():
    ASSETS.mkdir(parents=True, exist_ok=True)
    for tag, size in (("desktop", DESK), ("mobile", MOB)):
        for name, img in scene_layers_city("s01-horizon", size, tag).items():
            save(img, ASSETS / "scenes" / "s01-horizon" / tag / f"{name}.webp", quality=78)
        for name, img in scene_depth("s03-window", size, tag).items():
            save(img, ASSETS / "scenes" / "s03-window" / tag / f"{name}.webp", quality=82 if name == "color" else 90)
        for name, img in scene_layers_open("s04-open", size, tag).items():
            save(img, ASSETS / "scenes" / "s04-open" / tag / f"{name}.webp", quality=78)
    scene_sequence("s02-threshold")
    total = sum(p.stat().st_size for p in ASSETS.rglob("*") if p.is_file())
    print(f"placeholders written to {ASSETS} ({total / 1e6:.1f} MB)")


if __name__ == "__main__":
    main()
