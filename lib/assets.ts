/**
 * CHIWIQ — central media manifest.
 *
 * Films are H.264 MP4 with their original soundtrack (AAC). H.264 is decoded in
 * hardware on practically every device, which keeps playback smooth.
 *
 * Every film and still on the site is referenced from HERE only. To replace a
 * clip: export it with the same base name into /public/assets/videos (desktop
 * .mp4 plus -mobile.mp4) and a poster into /public/assets/images,
 * then keep or flip `ready`. No component changes are needed.
 */

export interface Film {
  id: string;
  /** base filename without extension */
  name: string;
  ready: boolean;
  chapter: string;
  description: string;
}

const film = (id: string, name: string, chapter: string, description: string, ready = true): Film => ({
  id,
  name,
  ready,
  chapter,
  description,
});

export const films = {
  intelligentWorld: film(
    "01",
    "01-intelligent-world",
    "Intelligent world",
    "Three professionals observe a city at sunset while a drone surveys traffic and infrastructure."
  ),
  realityAsAnApi: film(
    "02",
    "02-reality-as-an-api",
    "Reality as an API",
    "Two professionals explore a miniature digital twin of a city on a transparent tabletop."
  ),
  businessIntelligence: film(
    "03",
    "03-business-intelligence",
    "Business intelligence",
    "A business owner studies an operations dashboard that turns sales patterns into recommendations."
  ),
  predictiveIntelligence: film(
    "04",
    "04-predictive-intelligence",
    "Predictive intelligence",
    "An industrial engineer with AR glasses inspects pumps while computer vision flags one for attention."
  ),
  spatialIntelligence: film(
    "05",
    "05-spatial-intelligence",
    "Spatial intelligence",
    "Four researchers work with a digital model on a transparent spatial interface."
  ),
  embodiedIntelligence: film(
    "06",
    "06-embodied-intelligence",
    "Embodied intelligence",
    "A robotics engineer works beside a service robot. Footage in production.",
    false
  ),
} satisfies Record<string, Film>;

export const filmSources = (f: Film) => ({
  mp4: `/assets/videos/${f.name}.mp4`,
  mobile: `/assets/videos/${f.name}-mobile.mp4`,
  poster: `/assets/images/${f.name}.jpg`,
  posterMobile: `/assets/images/${f.name}-mobile.jpg`,
});

/** Real product captures — not supplied yet. */
export const productShots = {
  crop: { src: "/assets/products/crop/dashboard.png", ready: false },
  cirp: { src: "/assets/products/cirp/kitchen-display.png", ready: false },
};
