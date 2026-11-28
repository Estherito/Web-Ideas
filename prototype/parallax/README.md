# CHIWIQ parallax prototype

An isolated, dependency-free prototype of the CHIWIQ immersive parallax engine,
with temporary monochrome placeholder artwork. It doesn't touch the Next.js site
in the repository root.

## Run it

```bash
cd prototype/parallax
python3 -m http.server 4173
```

Open <http://localhost:4173>. Add `?debug` to see layer outlines and live engine state.

## What it demonstrates

| Scene | Technique | Transition in |
|---|---|---|
| `s01-horizon` | Layered parallax (6 depth layers, keyframed camera, pointer drift on desktop) | n/a |
| `s02-threshold` | Scroll-controlled image sequence (96 frames, holds, progressive loading) | iris |
| `s03-window` | Depth-map camera move (WebGL, one image + depth map) | crossfade |
| `s04-open` | Layered parallax | wipe up |

Scenes overlap on one scroll timeline, so the next scene is already moving
while it's revealed. Transitions are seamless, never hard cuts.

## Structure

```
index.html              page + all copy (crawlable HTML; captions use data-in/data-out)
src/chiwiq-parallax.js  the engine (no dependencies, ~24 KB unminified)
src/main.js             boots the engine; prototype label and ?debug overlay
src/styles.css          black, white and grayscale only
assets/manifest.json    central asset manifest (scenes, layers, depths, cameras, transitions)
assets/scenes/…         web-ready assets (see ASSET_SPEC.md)
masters/                production masters from the creative team (not deployed)
tools/make_placeholders.py   regenerates the placeholder art (procedural, no AI)
tools/prep_assets.py         masters → web layers and depth maps (forces grayscale)
tools/prep_sequence.sh       film → frame-sequence tiers + frames manifest (ffmpeg)
tools/check_assets.py        validates sizes, alpha, grayscale, frame counts, budgets
ASSET_SPEC.md           exact specification for the creative team
```

## Engine behaviour

- **Native scroll, never hijacked.** A sticky stage renders the scene. On mouse and trackpad the engine smooths only what is *drawn*; on touch it follows the finger directly.
- **Progressive loading.** The current scene and its neighbours load first. Sequences load frame 1, the last frame, then coarse-to-fine (every 64th, 32nd …), six requests at a time, decoded off the main thread. Missing frames fall back to the nearest loaded one, never a blank. Scenes three or more steps away release their frames.
- **Responsive tiers.** Mobile (≤ 760px wide, or portrait) loads the portrait artwork and the 900px sequence tier. Height-only resizes from the mobile URL bar are ignored to prevent jumps.
- **Reduced motion.** No smoothing or pointer drift. Layer cameras sit still, sequences step between their hold frames (only those frames are downloaded), the depth scene shows a still, and every transition becomes a crossfade.
- **No JavaScript.** Scenes become a stacked, readable page with all copy visible.

## Manifest reference (per scene)

```jsonc
{
  "id": "s01-horizon",            // matches <section data-scene="…"> in index.html
  "type": "layers",               // layers | sequence | depth
  "length": 2.4,                  // scroll length in viewport heights
  "enter": { "type": "iris", "length": 0.9, "origin": [0.5, 0.45] },  // iris | wipe | crossfade
  "camera": [[0, {"x":0,"y":0,"zoom":1}], [1, {"x":0.06,"y":-0.03,"zoom":1.22}]],
  "layers": [{ "id": "sky", "depth": 0, "src": { "desktop": "…", "mobile": "…" } }],
  "keys": [[0,0],[0.12,6],[0.24,6],[1,95]],   // sequence: [progress, frame]; equal frames = a hold
  "strength": 0.03, "focus": 0.45            // depth: displacement amount, plane that stays still
}
```

## Path to production

The engine is plain JavaScript with no framework, so it can be mounted inside
the Next.js site as a client component (load the script, point it at a
`track`/`stage` pair and the manifest). Copy stays in the page markup for SEO.
That integration is the next step once the final artwork and narrative arrive.

Techniques adapted, with credit, from [Moh4696/open-3d-skills](https://github.com/Moh4696/open-3d-skills)
and [oso95/scroll-world](https://github.com/oso95/scroll-world) (both MIT):
frame holds, coarse-to-fine loading, reduced-motion stepping, the seam rule and
ignoring height-only resizes on touch. No code from those projects is copied.
