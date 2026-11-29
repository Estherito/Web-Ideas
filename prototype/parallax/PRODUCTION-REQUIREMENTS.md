# CHIWIQ: outstanding production requirements (one batch)

Status as of this preview: **all four scenes run on interim flattened photographs** built
from the supplied references (`assets/interim-provenance.json` records source, crop, upscale
and grade for every file). Nothing below has been generated, purchased or faked: no layers,
no film, no depth maps. When these files arrive, place them at the paths shown, run the
tools, switch the scene `type` in `assets/manifest.json` and set `status` to `final`.

## A. Shared generation prefix (prepend to every prompt, unchanged)

> Photorealistic editorial cinema, strictly neutral monochrome, natural directional daylight
> from frame right, restrained contrast, deep shadows 4 and highlights 251, subtle consistent
> grain, contemporary globally relatable environments, diverse people across Nigeria and USA
> without stereotypes, natural hands and expressions, no visible text, logos, robots,
> holograms or neon. Central 80% safe action, edge bleed.

Identity reference for the recurring cast: `masters/references/horizon-desktop.png` and
`horizon-mobile.png`. Do **not** use `cast-alternate.png` as an identity reference (its
arrangement conflicts with the chosen horizon).

## B. Files required (24 masters)

Paths are relative to `prototype/parallax/masters/`. Desktop 3840×2160, mobile 2160×3840.
16-bit PNG where genuine; disclose upscaling and source bit depth.

| # | Path | Spec | Prompt (after the prefix) | References |
|---|---|---|---|---|
| 1–6 | `s01-horizon/desktop/{sky,far,mid,near,subject,atmosphere}.png` | Registered layers, straight alpha (sky opaque), clean plates behind every occlusion | "Rooftop terrace at golden hour above a contemporary city; the recurring cast of four looking toward the horizon, separated into sky, far skyline, mid buildings, near terrace, subject and atmosphere plates." Prefer fewer layers if separation looks artificial (update `layers` in the manifest). | horizon-desktop (composition), terrace-reference and city-reference (inspiration only, not plates) |
| 7–12 | `s01-horizon/mobile/{same six}.png` | As above, portrait composition | Same, composed for 9:16 | horizon-mobile |
| 13 | `s02-threshold/desktop.mov` (or .mp4) | 3840×2160, 24 fps, 4–6 s, one continuous shot, sampled to 96 frames | "Contemporary street-level restaurant/retail entrance; the owner opening for the day; interior with staff and ordinary customers; an understated POS terminal with no readable screen. One slow constant forward dolly through the doorway; people remain naturally posed with minimal movement; no cuts, exposure changes, morphs or focus hunting." First frame should match the bright horizon light of S01. | S01 final last frame (match cut), cast references |
| 14 | `s02-threshold/mobile.mov` | 2160×3840, same timing as desktop | Same, composed for portrait | As above |
| 15–16 | `s03-window/desktop/{color,depth}.png` | Colour + aligned 16-bit depth (white = near), retouched boundaries | "Business owner beside a large window reviewing a tablet, quiet concentration, contemporary workplace, soft right-side light, no readable screen. Window shape matches the S02 doorway." Depth from a rendered Z-pass or Depth Anything V2 **Small** (Apache-2.0). | Actual last frame of the S02 film (doorway/window match) |
| 17–18 | `s03-window/mobile/{color,depth}.png` | As above, portrait | Same, composed for portrait | As above |
| 19–21 | `s04-open/desktop/{sky,land,subject}.png` | Registered alpha, clean plates; sky opaque with open space for closing copy | "Expansive city horizon; diverse ordinary people at a public overlook; calm optimism; not a staged corporate line-up. End on open sky for the closing copy." | open-landscape-reference (lighting) |
| 22–24 | `s04-open/mobile/{sky,land,subject}.png` | As above, separate portrait composition | Same, composed for portrait | As above |

## C. Non-artwork items

| Item | Needed for | Where it goes |
|---|---|---|
| Verified CROP screenshots (2–3, real product, PNG ≥ 2400 px wide) | Products section | `assets/products/crop/` (new; add `<img>` to the CROP card) |
| Verified CIRP screenshots (kiosk, kitchen display, cash) | Products section | `assets/products/cirp/` |
| Verified contact route (email or form endpoint) | "Get in touch" button and Contact section | `index.html` `#contact` |
| Verified product URLs, if CROP/CIRP have their own sites | "Explore CROP and CIRP" button | `index.html` `#products` |
| Final logo source (vector from the original artwork). The supplied SVGs are reconstructed path traces. | Navigation, footer | `assets/brand/chiwiq-{white,black}.svg` |
| Licensed web fonts decision (currently Google Fonts: Space Grotesk, Inter, IBM Plex Mono) | Typography | `index.html` `<head>` |

## D. After delivery

```bash
python3 tools/prep_assets.py                       # layers + depth scenes → assets/
tools/prep_sequence.sh s02-threshold masters/s02-threshold/desktop.mov masters/s02-threshold/mobile.mov 96
python3 tools/check_assets.py                      # must report 0 problems and 0 interim scenes
node tools/browser_check.js http://localhost:4173/ # desktop, mobile, reduced motion
```

Manifest changes per scene: `s01-horizon` and `s04-open` → `"type": "layers"` with `layers`
(see `manifest-demo.json`); `s02-threshold` → `"type": "sequence"` with `frames`, `poster`
and `keys`; `s03-window` → `"type": "depth"` with `color`, `depthMap`, `strength`, `focus`.
Remove `statusNote` and set `"status": "final"`.

**Budget:** no paid generation has been used. Approve a tool and budget before the batch is
generated.
