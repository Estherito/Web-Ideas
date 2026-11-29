# CHIWIQ parallax: production asset specification

> **Current state:** the website (`index.html`) runs on interim flattened stills built from
> the supplied references (scene `type: "still"`, `status: "interim"`). Sections 2–3 describe
> the final masters that replace them; the outstanding batch is listed in
> `PRODUCTION-REQUIREMENTS.md`. Placeholder demo assets now live under `assets/demo/`.

For the creative team delivering final photorealistic artwork. Everything here
is what the engine expects; if a file matches this spec and is placed at the
listed path, it appears on the site with **no code changes**.

---

## 1. Rules for every asset

| Rule | Requirement |
|---|---|
| Colour | **Strictly black, white and grayscale.** R = G = B on every pixel. No tints, no split-toning, no colour grain. The tools force this, but deliver graded grayscale so nothing shifts. |
| Colour space | sRGB (gray gamma 2.2 is fine for masters). |
| Black / white points | Deepest shadow ≈ 2–6 (of 255), brightest highlight ≈ 248–253. Use the same values on every asset so scenes match. |
| Grade and grain | One shared grade (curve or LUT) and one grain setting for the whole project. Apply it to **every** still, layer and film frame before delivery. |
| Light | One consistent key-light direction per scene; transitions between scenes should not flip light direction. |
| People | Diverse, contemporary, real-world people and places (Nigeria and the United States first). Same person = same face, build, hair and clothing in every scene they appear in. |
| Banned | Glowing objects, holograms, futuristic labs, robots, visible logos or legible text in the artwork, AI artefacts (extra fingers, melted hands, warped text). |
| Bit depth (masters) | 16-bit per channel where possible (PNG or TIFF). |
| Naming | Lowercase, exactly as in section 3. Scene ids look like `s01-horizon`. |

Masters go in `prototype/parallax/masters/` (kept out of the website). The
tools convert them into web files in `prototype/parallax/assets/`.

---

## 2. Scene types and exact specs

### 2A. Layered parallax scene (`type: "layers"`)

A scene split into depth planes that move at different speeds as the camera moves.

| | Desktop | Mobile |
|---|---|---|
| Master canvas | **3840 × 2160** (16:9) | **2160 × 3840** (9:16), composed for phones (not a crop) |
| Master format | One file per layer, **PNG-16 or TIFF with straight (unpremultiplied) alpha**; background layer opaque | same |
| Web delivery (made by `tools/prep_assets.py`) | WebP **2560 × 1440**, quality 80 | WebP **1080 × 1920**, quality 80 |
| Target weight | ≤ 600 KB per layer, ≤ 3 MB per scene | ≤ 300 KB per layer, ≤ 1.5 MB per scene |
| Layers | 3–7 (fewer is calmer) | the same layers, recomposed for portrait |

Requirements:

- **Registered layers.** Every layer of a scene has the same canvas size and position. Export them all from one layered master (for example a PSD).
- **Clean plates.** Each layer must be fully painted *behind* anything in front of it. When the foreground moves, the area it uncovers must exist in the layer behind (inpaint or shoot clean plates). Missing plates show as holes.
- **Bleed and safe area.** The engine enlarges layers by 12–14% and moves them, so the outer **7% on every edge may be cropped**. Keep faces, hands and the key action inside the **central 80%**. Artwork must still reach every edge.
- **Edges.** Hair, smoke and soft edges need clean alpha with no dark or light fringe (decontaminate edges).
- **Depth values** (set in the manifest, 0 = still, 1 = moves most). Typical: sky 0, far 0.1–0.2, mid 0.3–0.5, near 0.6–0.8, subject 0.7–0.9, foreground atmosphere 1.0.

Current layered scenes:

| Scene | Layers (back to front) |
|---|---|
| `s01-horizon` | `sky` (opaque), `far`, `mid`, `near`, `subject`, `atmosphere` |
| `s04-open` | `sky` (opaque), `land`, `subject` |

### 2B. Scroll-controlled image sequence (`type: "sequence"`)

A short film whose frames are played by scrolling (forwards and backwards).

| | Desktop tier `1600` | Mobile tier `900` |
|---|---|---|
| Source master | **3840 × 2160**, 24 fps, ProRes 422 HQ, or PNG/TIFF frames | **2160 × 3840**, 24 fps, composed for portrait |
| Duration | 4–6 s (the tool samples 60–120 frames) | same timing as desktop |
| Web delivery (made by `tools/prep_sequence.sh`) | WebP **1600 × 900**, quality 72, `0001.webp` … | WebP **900 × 1600**, quality 72 |
| Frame count | 60–120 (prototype: 96) | must equal desktop count |
| Budget | ≤ 16 MB per scene | ≤ 8 MB per scene |

Requirements:

- **One continuous shot.** No cuts, no flashes, no auto-exposure or focus hunting. Scrolling backwards plays it in reverse, so it must read in both directions.
- **Slow, constant camera motion** on one axis (dolly, push, crane), and no sudden speed changes.
- **Seam rule** (for chained films). The first frame of a film must match the last frame of the film before it. If films are generated, start each one from the *actual exported last frame* of the previous film, not from the original still.
- **Holds.** Mark 1–3 moments where the image can rest while text is read (the frames are set in `keys` in the manifest).
- **Poster.** The tool copies frame 1 of each tier to `poster-desktop.webp` / `poster-mobile.webp`.

Current sequence scene: `s02-threshold` (96 frames per tier).

### 2C. Depth-map scene (`type: "depth"`)

One still plus a depth map; the engine creates a slow camera move from them (WebGL).

| | Desktop | Mobile |
|---|---|---|
| Colour master | **3840 × 2160** | **2160 × 3840** |
| Depth master | Same size, **16-bit grayscale PNG**, **white = near, black = far** | same |
| Web delivery | WebP **2560 × 1440**: colour q82, depth q90 | WebP **1080 × 1920** |

Requirements:

- The depth map must be **pixel-aligned** with the colour image and smooth (no noise, no hard halos around edges).
- Sources: a rendered Z-depth pass, or Depth Anything V2 **Small** (Apache-2.0, OK for commercial use; Base, Large and Giant are non-commercial). Retouch the map so the subject separates cleanly from the background.
- Best for calm moves: portraits, rooms, landscapes. Avoid thin structures (railings, hair against the sky) at the depth boundary of the main subject, because they stretch.

Current depth scene: `s03-window`.

### 2D. Transitions (no extra files)

Transitions are set per scene in the manifest (`enter`): `iris` (circle from an origin point), `wipe` (up, down, left or right), `crossfade`. The best transitions are designed in the artwork:

- **Match cuts.** The last image of scene A and the first image of scene B share a shape, position or light (for example a doorway and a window in the same place).
- **Iris origin.** For an `iris`, tell us the point the reveal should grow from (as % of the frame), usually the subject or the light source.

---

## 3. Where every file goes

Web files (what the site loads) are under `prototype/parallax/assets/`:

```
assets/
├── manifest.json                         ← scene order, layers, depths, camera, transitions
└── scenes/
    ├── s01-horizon/                      layered parallax
    │   ├── desktop/ sky.webp far.webp mid.webp near.webp subject.webp atmosphere.webp   (2560×1440)
    │   └── mobile/  sky.webp far.webp mid.webp near.webp subject.webp atmosphere.webp   (1080×1920)
    ├── s02-threshold/                    image sequence
    │   ├── frames/
    │   │   ├── manifest.json             ← frame counts per tier (written by the tool)
    │   │   ├── 1600/ 0001.webp … 0096.webp   (1600×900)
    │   │   └── 900/  0001.webp … 0096.webp   (900×1600)
    │   ├── poster-desktop.webp
    │   └── poster-mobile.webp
    ├── s03-window/                       depth map
    │   ├── desktop/ color.webp depth.webp    (2560×1440)
    │   └── mobile/  color.webp depth.webp    (1080×1920)
    └── s04-open/                         layered parallax
        ├── desktop/ sky.webp land.webp subject.webp
        └── mobile/  sky.webp land.webp subject.webp
```

Masters (what the creative team delivers) go under `prototype/parallax/masters/`, mirroring the same names:

```
masters/
├── s01-horizon/desktop/sky.png far.png mid.png near.png subject.png atmosphere.png   (3840×2160)
├── s01-horizon/mobile/  … same layer names …                                          (2160×3840)
├── s02-threshold/desktop.mov   (or desktop.mp4)       (3840×2160, 24 fps)
├── s02-threshold/mobile.mov                           (2160×3840, 24 fps)
├── s03-window/desktop/color.png depth.png             (3840×2160, depth 16-bit)
├── s03-window/mobile/color.png depth.png              (2160×3840)
└── s04-open/{desktop,mobile}/sky.png land.png subject.png
```

Accepted master formats: `.png` `.tif` `.tiff` `.webp` `.jpg` (stills), `.mov` `.mp4` (films).

---

## 4. Hand-off workflow

1. Drop masters into `masters/` using the names above.
2. Layers and depth scenes: `python3 tools/prep_assets.py` (or `… prep_assets.py s01-horizon` for one scene).
3. Sequences: `tools/prep_sequence.sh s02-threshold masters/s02-threshold/desktop.mov masters/s02-threshold/mobile.mov 96`
4. Validate: `python3 tools/check_assets.py`. It must report **0 problems** (sizes, alpha, strict grayscale, frame counts, budgets).
5. Open the prototype with `?debug` to see layer outlines and live state.

**New scenes** need one manifest entry (copy an existing scene of the same type) and one `<section class="cx-scene" data-scene="…">` block in `index.html` for its copy.

---

## 5. Checklist per delivery

- [ ] Grayscale only, same grade, black and white points, and grain as the rest of the set
- [ ] Desktop **and** mobile versions (mobile composed for portrait)
- [ ] Layers registered, clean plates behind every foreground element, clean alpha edges
- [ ] Subject inside the central 80%; artwork reaches every edge
- [ ] Films: one continuous shot, constant motion, start and end frames match neighbouring scenes
- [ ] Depth maps aligned, smooth, white = near
- [ ] No text, logos, glowing objects or AI artefacts
- [ ] `check_assets.py` reports 0 problems
