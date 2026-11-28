# CHIWIQ — Immersive website prototype

An interactive cinematic documentary about intelligent systems, built with Next.js 15, React 19,
Three.js / React Three Fiber, GSAP and Tailwind 4.

**Palette:** Obsidian `#060708` · Titanium `#B9BEC5` · Acid lime `#C8FF00`
**Type:** Space Grotesk (display) · Inter (body)

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## The story (11 chapters)

| # | Chapter | What's real-time today | Cinematic asset that will replace / layer in |
|---|---------|------------------------|-----------------------------------------------|
| 01 | What if you knew? | Procedural city; lime scan wave + data layer expand with scroll | 01, 02 |
| 02 | The invisible losses | Animated illustrative ledger | 03 |
| 03 | Reality as an API | **Interactive restaurant twin** — scan-plane morph from physical to point-cloud, selectable zones, camera flights, data streams | 04, M1 (GLB) |
| 04 | CROP | Interactive supermarket twin | P1 + CROP recordings |
| 05 | CIRP | Animated order → kitchen → cash → intelligence flow | P2–P4 |
| 06 | Your own intelligence | **Intelligence Core** (22k-particle shader: idle / listening / thinking / responding) + configurable simulated assistant | — (procedural by design) |
| 07 | Before it becomes a tragedy | CSS/SVG concept visuals | 07–10 |
| 08 | Skills without borders | Placeholder slate | 11 |
| 09 | Pontus *(in development)* | Placeholder slate | 12 |
| 10 | Beyond the screen | Placeholder slates + capability marquee | 13, 14 |
| 11 | The final horizon | Halftone planet, city network, sunrise; camera pulls back with scroll | 15 |

## Replacing placeholder media

All media is referenced from **`lib/assets.ts`** only. To swap in a Flow/Veo film, screenshot or model:

1. Export it to the path listed in the manifest (e.g. `public/assets/videos/03-restaurant-owner.mp4`).
2. Add the poster image (and optional `-mobile.mp4`).
3. Set `ready: true`.

No component changes needed. Until `ready` is true, a procedural scene or labelled slate renders —
nothing 404s. Video spec: H.264 MP4, 1920×1080 at ~6–8 Mbps for desktop, 1080×1350 at ~2 Mbps for
mobile, muted, 8 s seamless loop, poster JPG at 1920×1080.

Twin layouts live in `lib/twins.ts` (boxes + zones + illustrative metrics). A production GLB from
Blender/Polycam can replace the procedural geometry while keeping the same zones and hotspots.

## Engineering notes

- WebGL canvases mount lazily near the viewport, pause (`frameloop="never"`) offscreen, cap DPR at 1.75,
  and three.js is code-split out of the initial bundle (~166 kB first load).
- WebGL fallback, `prefers-reduced-motion` support, keyboard-accessible zone lists that mirror every 3D
  hotspot, skip link, semantic headings.
- SEO: metadata, Open Graph, JSON-LD (Organization + CROP + CIRP), `sitemap.xml`, `robots.txt`. All
  business copy is HTML, never canvas-only.
- R3F v9 copies a `uniforms` prop into the material; shaders here use `bindUniforms()` so per-frame
  animation reaches the GPU.

## To confirm before launch

- `hello@chiwiq.com` in the footer is a **placeholder** — replace with the real contact address.
- Logo mark in `components/sections/Nav.tsx` is a placeholder; swap in the official SVG.
- All figures and assistant answers are fictional and labelled as such. Research concepts are badged.
