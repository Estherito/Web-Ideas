/**
 * CHIWIQ — Central asset manifest.
 *
 * Every cinematic image, video, model and product capture used on the site is
 * referenced from HERE and nowhere else. To swap a placeholder for production
 * media: drop the file into /public/assets/... at the listed path and set
 * `ready: true`. No component changes are required.
 *
 * While `ready` is false, components render a procedural/WebGL stand-in or a
 * labelled placeholder slate — never a broken <video> or an invented URL.
 */

export type AssetKind = "video" | "image" | "model" | "screenshot" | "audio";

export interface Asset {
  id: string;
  kind: AssetKind;
  /** Public path, relative to /public */
  src: string;
  /** Optional lightweight mobile encode */
  mobileSrc?: string;
  /** Poster image for videos */
  poster?: string;
  ready: boolean;
  chapter: string;
  purpose: string;
  tool: string;
}

export const assets = {
  openingCity: {
    id: "01",
    kind: "image",
    src: "/assets/images/01-opening-city.jpg",
    ready: false,
    chapter: "01 — What if you knew?",
    purpose: "Hero poster / first frame of the reality-awakening film",
    tool: "Google Flow · Imagen",
  },
  realityAwakening: {
    id: "02",
    kind: "video",
    src: "/assets/videos/02-reality-awakening.mp4",
    mobileSrc: "/assets/videos/02-reality-awakening-mobile.mp4",
    poster: "/assets/images/01-opening-city.jpg",
    ready: false,
    chapter: "01 — What if you knew?",
    purpose: "Aerial city with a lime scan wave revealing the data layer",
    tool: "Google Flow · Veo",
  },
  restaurantOwner: {
    id: "03",
    kind: "video",
    src: "/assets/videos/03-restaurant-owner.mp4",
    mobileSrc: "/assets/videos/03-restaurant-owner-mobile.mp4",
    poster: "/assets/images/03-restaurant-owner.jpg",
    ready: false,
    chapter: "02 — The invisible losses",
    purpose: "Owner reviewing figures after closing — the emotional problem",
    tool: "Google Flow · Veo",
  },
  physicalToDigital: {
    id: "04",
    kind: "video",
    src: "/assets/videos/04-physical-to-digital.mp4",
    poster: "/assets/images/04-physical-to-digital.jpg",
    ready: false,
    chapter: "03 — Reality as an API",
    purpose: "Restaurant dissolves into a point-cloud twin; hands off to WebGL",
    tool: "Google Flow · Veo",
  },
  restaurantTwinModel: {
    id: "M1",
    kind: "model",
    src: "/assets/models/restaurant-cutaway.glb",
    ready: false,
    chapter: "03 — Reality as an API",
    purpose: "Production restaurant cutaway (procedural model used until ready)",
    tool: "Blender · Polycam · Meshy",
  },
  cropDashboard: {
    id: "P1",
    kind: "screenshot",
    src: "/assets/products/crop/dashboard.png",
    ready: false,
    chapter: "04 — CROP",
    purpose: "Real CROP dashboard capture",
    tool: "Screen capture",
  },
  cirpKitchen: {
    id: "P2",
    kind: "screenshot",
    src: "/assets/products/cirp/kitchen-display.png",
    ready: false,
    chapter: "05 — CIRP",
    purpose: "Real CIRP kitchen display capture",
    tool: "Screen capture",
  },
  cirpKiosk: {
    id: "P3",
    kind: "screenshot",
    src: "/assets/products/cirp/kiosk.png",
    ready: false,
    chapter: "05 — CIRP",
    purpose: "Real CIRP self-service kiosk capture",
    tool: "Screen capture",
  },
  cirpCash: {
    id: "P4",
    kind: "screenshot",
    src: "/assets/products/cirp/cash-system.png",
    ready: false,
    chapter: "05 — CIRP",
    purpose: "Real CIRP cash management capture",
    tool: "Screen capture",
  },
  crowdSafety: {
    id: "07",
    kind: "video",
    src: "/assets/videos/07-crowd-safety.mp4",
    poster: "/assets/images/07-crowd-safety.jpg",
    ready: false,
    chapter: "07 — Before it becomes a tragedy",
    purpose: "Crowd density heatmap concept",
    tool: "Google Flow · Veo",
  },
  counterfeit: {
    id: "08",
    kind: "video",
    src: "/assets/videos/08-counterfeit.mp4",
    poster: "/assets/images/08-counterfeit.jpg",
    ready: false,
    chapter: "07 — Before it becomes a tragedy",
    purpose: "Pharmacist verifies a package fingerprint",
    tool: "Google Flow · Veo",
  },
  flood: {
    id: "09",
    kind: "video",
    src: "/assets/videos/09-flood.mp4",
    poster: "/assets/images/09-flood.jpg",
    ready: false,
    chapter: "07 — Before it becomes a tragedy",
    purpose: "Neighbourhood flood-exposure simulation",
    tool: "Google Flow · Veo",
  },
  infrastructure: {
    id: "10",
    kind: "video",
    src: "/assets/videos/10-infrastructure.mp4",
    poster: "/assets/images/10-infrastructure.jpg",
    ready: false,
    chapter: "07 — Before it becomes a tragedy",
    purpose: "Drone inspection of a telecom tower",
    tool: "Google Flow · Veo",
  },
  labourTeleportation: {
    id: "11",
    kind: "video",
    src: "/assets/videos/11-labour-teleportation.mp4",
    poster: "/assets/images/11-labour-teleportation.jpg",
    ready: false,
    chapter: "08 — Skills without borders",
    purpose: "Remote specialist guides a technician via a shared twin",
    tool: "Google Flow · Veo",
  },
  pontus: {
    id: "12",
    kind: "video",
    src: "/assets/videos/12-pontus.mp4",
    poster: "/assets/images/12-pontus.jpg",
    ready: false,
    chapter: "09 — Pontus",
    purpose: "Doctor supported by a quiet intelligence layer",
    tool: "Google Flow · Veo",
  },
  spatial: {
    id: "13",
    kind: "video",
    src: "/assets/videos/13-spatial.mp4",
    poster: "/assets/images/13-spatial.jpg",
    ready: false,
    chapter: "10 — Beyond the screen",
    purpose: "Gesture interaction with a holographic twin",
    tool: "Google Flow · Veo",
  },
  robotics: {
    id: "14",
    kind: "video",
    src: "/assets/videos/14-robotics.mp4",
    poster: "/assets/images/14-robotics.jpg",
    ready: false,
    chapter: "10 — Beyond the screen",
    purpose: "Service robot alongside restaurant staff",
    tool: "Google Flow · Veo",
  },
  finalHorizon: {
    id: "15",
    kind: "video",
    src: "/assets/videos/15-final-horizon.mp4",
    poster: "/assets/images/15-final-horizon.jpg",
    ready: false,
    chapter: "11 — The final horizon",
    purpose: "City-to-orbit pullback (procedural Earth used until ready)",
    tool: "Google Flow · Veo",
  },
} satisfies Record<string, Asset>;

export type AssetKey = keyof typeof assets;
