#!/usr/bin/env python3
"""Validate assets/ against the manifest and ASSET_SPEC.md.

Checks every referenced file exists, its dimensions and format, strict
grayscale (R=G=B), alpha on layers above the background, sequence frame counts
against keys, and per-scene / mobile weight budgets.

    python3 tools/check_assets.py                      # website manifest
    python3 tools/check_assets.py manifest-demo.json   # engine demo manifest
Exit code 1 if anything fails. Scenes whose status is not "final" are listed as
interim so temporary artwork is never mistaken for production assets.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
problems: list[str] = []
warnings: list[str] = []

# minimum delivery sizes (placeholders are allowed at 1920x1080 / 1080x1920)
MIN = {"desktop": (1920, 1080), "mobile": (1080, 1920)}
SEQ = {"1600": (1600, 900), "900": (900, 1600)}
BUDGET_MB = {"sequence-desktop": 16, "sequence-mobile": 8, "scene": 6}


def check_image(rel: str, form: str | None, need_alpha: bool | None, exact=None):
    p = ASSETS / rel
    if not p.exists():
        problems.append(f"missing: {rel}")
        return 0
    try:
        im = Image.open(p)
        im.load()
    except Exception as e:  # noqa: BLE001
        problems.append(f"unreadable: {rel} ({e})")
        return 0
    if p.suffix.lower() not in (".webp", ".avif", ".jpg", ".png"):
        warnings.append(f"unexpected format {p.suffix}: {rel}")
    if exact and im.size != exact:
        problems.append(f"size {im.size} != {exact}: {rel}")
    elif form and (im.width < MIN[form][0] or im.height < MIN[form][1]):
        problems.append(f"too small {im.size} (min {MIN[form]}): {rel}")
    has_alpha = im.mode in ("RGBA", "LA")
    if need_alpha is True and not has_alpha:
        problems.append(f"needs transparency (alpha): {rel}")
    if need_alpha is False and has_alpha and im.getchannel("A").getextrema()[0] < 255:
        warnings.append(f"background layer has transparency: {rel}")
    rgb = im.convert("RGB")
    r, g, b = rgb.split()
    if ImageChops.difference(r, g).getextrema()[1] > 2 or ImageChops.difference(g, b).getextrema()[1] > 2:
        problems.append(f"not strict grayscale (colour found): {rel}")
    return p.stat().st_size


def main():
    name = sys.argv[1] if len(sys.argv) > 1 else "manifest.json"
    m = json.loads((ASSETS / name).read_text())
    print(f"manifest: {name}")
    ids = set()
    interim = []
    for s in m["scenes"]:
        sid, t = s["id"], s["type"]
        if sid in ids:
            problems.append(f"duplicate scene id {sid}")
        ids.add(sid)
        size = 0
        if s.get("status", "final") != "final":
            interim.append(f"{sid}: {s.get('statusNote', s['status'])}")
        if t == "still":
            for form in ("desktop", "mobile"):
                size += check_image(s["src"][form], form, need_alpha=False)
        elif t == "layers":
            for i, L in enumerate(s["layers"]):
                for form in ("desktop", "mobile"):
                    size += check_image(L["src"][form], form, need_alpha=(i > 0) or None if i else False)
        elif t == "depth":
            for key in ("color", "depthMap"):
                for form in ("desktop", "mobile"):
                    size += check_image(s[key][form], form, need_alpha=None)
            for form in ("desktop", "mobile"):
                a, b = ASSETS / s["color"][form], ASSETS / s["depthMap"][form]
                if a.exists() and b.exists() and Image.open(a).size != Image.open(b).size:
                    problems.append(f"{sid}/{form}: colour and depth map sizes differ")
        elif t == "sequence":
            fm = json.loads((ASSETS / s["frames"]["manifest"]).read_text())
            for form, tier in s["frames"]["tiers"].items():
                info = fm["tiers"].get(tier)
                if not info:
                    problems.append(f"{sid}: tier {tier} missing from frames manifest")
                    continue
                tier_bytes = 0
                for i in range(info["count"]):
                    rel = s["frames"]["path"].replace("{tier}", tier).replace("{index}", f"{i + 1:04d}")
                    # full checks on a sample, existence on all
                    if i % 12 == 0 or i == info["count"] - 1:
                        tier_bytes += check_image(rel, None, None, exact=SEQ.get(tier))
                    elif not (ASSETS / rel).exists():
                        problems.append(f"missing frame: {rel}")
                    else:
                        tier_bytes += (ASSETS / rel).stat().st_size
                mb = tier_bytes / 1e6
                budget = BUDGET_MB["sequence-mobile" if form == "mobile" else "sequence-desktop"]
                if mb > budget:
                    problems.append(f"{sid} {form} frames {mb:.1f} MB > budget {budget} MB")
                last_key = max(k[1] for k in s["keys"])
                if last_key > info["count"] - 1:
                    problems.append(f"{sid}: keys reference frame {last_key} but tier {tier} has {info['count']} frames")
            for form in ("desktop", "mobile"):
                check_image(s["poster"][form], None, None)
        else:
            problems.append(f"{sid}: unknown type {t}")
        if t != "sequence" and size / 1e6 > BUDGET_MB["scene"] * 2:
            warnings.append(f"{sid}: {size / 1e6:.1f} MB across desktop+mobile (budget {BUDGET_MB['scene']} MB per form)")
        print(f"checked {sid} ({t})")
    for i in interim:
        print("INTERIM", i)
    for w in warnings:
        print("WARN ", w)
    for p in problems:
        print("FAIL ", p)
    print(f"\n{len(problems)} problem(s), {len(warnings)} warning(s), {len(interim)} interim scene(s)")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
