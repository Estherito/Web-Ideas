# CHIWIQ — implementation handoff

This package contains six grayscale photographic references and reconstructed logo files, not a completed production asset set. Do not use old Flow assets. The references are 8-bit and below native 4K; clean plates are not pixel registered. Do not pass them off as finished layers.

## Claude: execute in the existing prototype branch
Read prototype/parallax/ASSET_SPEC.md and manifest.json. Preserve live site. Unpack logo and use white SVG on dark navigation, black on light. Fix overlapping captions and contrast. Build a full preview immediately with the available stills, using static or gentle CSS camera movement where final layers/film/depth are unavailable. Do not fake a depth map or claim a still zoom is a generated film. Keep missing assets explicitly listed. No paid generation without approval. Use available authorized image tools if present; otherwise return the exact missing files as a single batch, not repeated requests. Integrate final assets as available and run existing validators, desktop/mobile/reduced motion tests. Return preview URL, actual test results, missing assets and branch commit. No live deployment.

## Narrative and copy
1. Horizon — Intelligence Without Limits. / Every ambition begins with a person. We build intelligence to help people see further and make better decisions.
2. Threshold — See what matters. / Behind every business are decisions, responsibilities and livelihoods. CROP helps retailers understand sales and business performance. CIRP connects restaurant operations, from ordering to the kitchen.
3. Window — Understand today. Anticipate tomorrow. / We are exploring computer vision, digital twins and predictive intelligence to help people understand the physical world and act with greater confidence. Label these research and future vision, not released features.
4. Open — The sky is our starting point. / Intelligence should expand what people can do. Explore CROP and CIRP, or get in touch. Use existing verified product/contact routes; do not invent URLs.

## Visual direction and prompts for remaining assets
Shared prefix for every generation: photorealistic editorial cinema, strictly neutral monochrome, natural directional daylight from frame right, restrained contrast, deep shadows 4 and highlights 251, subtle consistent grain, contemporary globally relatable environments, diverse people across Nigeria and USA without stereotypes, natural hands and expressions, no visible text, logos, robots, holograms or neon. Central 80% safe action, edge bleed. Generate separate landscape 16:9 and portrait 9:16 compositions; preserve recurring cast identity and clothing with supplied references. Do not use the alternate cast as an identity reference if it conflicts with the chosen horizon.

S01: use horizon-desktop and horizon-mobile as composition references. Produce registered sky, far skyline, mid buildings, near terrace, subject and atmosphere layers, with clean plates behind all occlusions. Existing terrace and city references are inspiration only, not aligned plates. Prefer fewer layers if separation looks artificial; update manifest accordingly.

S02: contemporary street-level restaurant/retail entrance, owner opening for the day, interior with staff and ordinary customers, understated POS terminal with no readable screen. Match bright horizon to doorway light. Motion prompt: one slow constant forward dolly through doorway, people remain naturally posed with minimal movement, no cuts, exposure changes, morphs or focus hunting. 4–6 seconds, 24 fps, separate portrait and landscape with matching timing; use actual last frame for next match cut. No generated product UI; use verified screenshots separately when supplied.

S03: business owner beside a large window reviewing a tablet, quiet concentration, contemporary workplace, soft right-side light, no readable screen. Match doorway/window shape. Generate still in both orientations; derive actual aligned depth with commercially permitted Depth Anything V2 Small or rendered depth, retouch boundaries, white near. Gentle camera move only.

S04: expansive city horizon and diverse ordinary people in a public overlook, calm optimism, no staged corporate lineup; use open-landscape-reference as lighting inspiration. Generate separate portrait composition. Separate sky, land, subject with registered alpha and clean plates. End with open sky for closing copy.

## Exact delivery paths (relative to prototype/parallax/masters)
- s01-horizon/{desktop,mobile}/{sky,far,mid,near,subject,atmosphere}.png (12)
- s02-threshold/{desktop,mobile}.mov or .mp4 (2)
- s03-window/{desktop,mobile}/{color,depth}.png (4)
- s04-open/{desktop,mobile}/{sky,land,subject}.png (6)
Desktop 3840x2160, mobile 2160x3840. Layers straight alpha except opaque sky. Depth 16-bit aligned PNG. Prefer 16-bit masters where genuine; disclose upscaling and source bit depth. Films 24 fps, 96 sampled frames each. Use prep_assets.py, prep_sequence.sh and check_assets.py as documented in existing spec. Check grayscale, budgets, seams, clean plates, caption readability and mobile framing. If tools unavailable, retain honest still fallback and identify missing masters. Do not substitute blank transparent layers or fabricated depth to pass validation.
