# CHIWIQ — cinematic website

A scroll-driven story told through five films, built with Next.js 15, React 19, Tailwind 4 and
React Three Fiber (for the AI assistant's particle core).

**Palette:** Blackstone `#0E0E0C` and Whiteout `#F3F3EE` only. Highlights use a contextual accent: whiteout on blackstone, blackstone on whiteout. (The films keep their original colours.)
**Type:**
- Space Grotesk 600 for headlines and cinematic statements (letter-spacing -0.04em)
- Inter for paragraphs, navigation, buttons and product copy (line-height 1.6)
- IBM Plex Mono for technical labels, digital-twin and data readouts

| Role | Class | Size (clamp) |
|---|---|---|
| Hero / cinematic statement | `.t-hero`, `.t-statement` | 48 → 104px |
| Chapter headline | `.t-chapter` | 40 → 80px |
| Section heading | `.t-section` | 36 → 56px |
| Product heading | `.t-product` | 28 → 36px |
| Body | `.t-body` | 16 → 18px |
| Navigation | `.t-nav` | 15px |
| Button | `.t-button` | 16px |
| Technical label | `.t-label` | 12 → 13px |

Tokens live in `app/globals.css` (`--t-*`).

```bash
npm install
npm run dev      # http://localhost:3000
```

## The story

| # | Section | Film | Status label |
|---|---------|------|--------------|
| 01 | Intelligent world (hero) | `01-intelligent-world` | — |
| — | One story, five horizons (chapter index) | — | — |
| 02 | Business intelligence | `03-business-intelligence` | Available now (via CROP & CIRP) |
| — | CROP & CIRP | real screenshots pending | Available now |
| — | Your own intelligence (assistant concept) | — | Future vision |
| 03 | Predictive intelligence | `04-predictive-intelligence` | In development |
| 04 | Reality as an API | `02-reality-as-an-api` | Research & development |
| 05 | Spatial intelligence | `05-spatial-intelligence` | Future vision |
| 06 | Embodied intelligence | **placeholder** until the robotics film arrives | Future vision |
| — | Closing: "the sky is our starting point" | still from film 01 | — |

The order follows the narrative brief: understand the world, then your business, then prevent losses,
interact with reality, move beyond the screen, and act in the physical world.

## Media

`lib/assets.ts` is the only place media is referenced. Each film ships as:

- `public/assets/videos/<name>.mp4` (720p H.264 with original sound, ~3–5 MB)
- `public/assets/videos/<name>-mobile.mp4` (480p with sound, ~0.9–2 MB)
- `public/assets/images/<name>.jpg` and `<name>-mobile.jpg` (poster and fallback still)

Videos load only when near the screen, play only while on screen, start muted (the nav has a Sound switch), open full-screen via "Watch the film", and fall back to the poster still when autoplay is
blocked or the visitor prefers reduced motion.

**Adding the robotics film:** encode `06-embodied-intelligence` the same way, set `ready: true` in
`lib/assets.ts`, and swap the `<Embodied />` placeholder for a `<Cinema>` (see `app/page.tsx`).

Re-encode a source clip:

```bash
ffmpeg -i in.mp4 -vf scale=1280:720 -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -g 48 -c:a aac -b:a 128k -movflags +faststart out.mp4
ffmpeg -i in.mp4 -vf scale=854:480 -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -g 48 -c:a aac -b:a 96k -movflags +faststart out-mobile.mp4
ffmpeg -ss 0.4 -i in.mp4 -frames:v 1 -q:v 3 poster.jpg
```

## To fix before launch

- Film 01 shows **"CHIWIO"** instead of CHIWIQ on the sign and a jacket.
- Film 04 has on-screen typos: **"Tump"** (Temp) and **"Altention"** (Attention).
- The dashboard in film 03 is AI-invented, not the real CROP interface; it is labelled as a concept visualisation.
- `hello@chiwiq.com` is a placeholder contact address.
- Real CROP and CIRP screenshots are still needed (`lib/assets.ts` → `productShots`).
- Confirm the status labels (what is available now, in development, research or future vision).
