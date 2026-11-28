"use client";
import { useRef } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import { films } from "@/lib/assets";
import { useMedia } from "@/lib/media";
import { easeInOut, range, useProgress } from "@/lib/progress";
import Film from "@/components/ui/Film";

/**
 * Opening. The city film plays *inside* the letters of CHIWIQ. Scrolling pushes
 * the camera through the letters until the film fills the screen, then the
 * letterbox bars close in carrying the opening question.
 * Everything animated here is transform/opacity on a handful of layers.
 */
export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const mask = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLDivElement>(null);
  const { openTheater } = useMedia();

  useProgress(ref, (p) => {
    const z = easeInOut(range(p, 0, 0.42));
    if (mask.current) {
      mask.current.style.transform = `scale(${1 + Math.pow(z, 2.2) * 38})`;
      mask.current.style.opacity = String(1 - range(p, 0.26, 0.42));
      mask.current.style.visibility = p > 0.43 ? "hidden" : "visible";
    }
    if (film.current) film.current.style.transform = `scale(${1.25 - z * 0.25})`;
    if (hint.current) hint.current.style.opacity = String(1 - range(p, 0, 0.08));
    const b = easeInOut(range(p, 0.48, 0.7));
    if (top.current) top.current.style.transform = `translateY(${(b - 1) * 100}%)`;
    if (bottom.current) bottom.current.style.transform = `translateY(${(1 - b) * 100}%)`;
  });

  return (
    <section ref={ref} id="top" data-tone="dark" aria-labelledby="hero-h" className="relative h-[330vh] bg-stone">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div ref={film} className="film-center will-change-transform" style={{ transform: "scale(1.25)" }}>
          <Film film={films.intelligentWorld} eager position="45% 45%" />
        </div>

        {/* the knockout: dark plate with letters the film shows through */}
        <div ref={mask} className="knockout absolute inset-0 flex items-center justify-center will-change-transform" style={{ transformOrigin: "47.5% 50%" }} aria-hidden>
          <span className="display select-none text-[27vw] leading-none tracking-[-0.06em] text-white">CHIWIQ</span>
        </div>

        <div ref={hint} className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-4 pb-10 text-center">
          <p className="mono text-[11px] text-whiteout/70">Intelligence Without Limits</p>
          <div className="h-12 w-px overflow-hidden bg-whiteout/20">
            <div className="h-5 w-px animate-[drop_1.8s_ease-in-out_infinite] bg-lime" />
          </div>
        </div>

        {/* letterbox: the opening question */}
        <div ref={top} className="cinema-bar-static absolute inset-x-0 top-0 z-10 flex items-end bg-stone" style={{ transform: "translateY(-100%)" }}>
          <div className="mx-auto flex w-full max-w-[1680px] items-center justify-between px-5 pb-4 md:px-10 md:pb-5">
            <div className="mono flex items-center gap-3 text-[11px]">
              <span className="text-lime">01</span>
              <span className="h-px w-10 bg-whiteout/30" />
              <span className="text-whiteout/70">Intelligent world</span>
            </div>
            <span className="mono hidden text-[10px] text-whiteout/45 md:inline">6.5244° N · 3.3792° E</span>
          </div>
        </div>
        <div ref={bottom} className="cinema-bar-static absolute inset-x-0 bottom-0 z-10 bg-stone" style={{ transform: "translateY(100%)" }}>
          <div className="mx-auto grid w-full max-w-[1680px] gap-4 px-5 pt-5 md:grid-cols-[1.35fr_1fr] md:items-start md:gap-12 md:px-10 md:pt-7">
            <h1 id="hero-h" className="display bar-title text-[8.4vw] text-whiteout md:text-[3.3vw]">
              What if you knew before it <span className="text-lime">happened?</span>
            </h1>
            <div className="flex flex-col gap-4">
              <p className="max-w-lg text-sm leading-relaxed text-whiteout/70 md:text-[15px]">
                Intelligence that helps you protect what matters: understand your operations, prevent avoidable losses and
                act earlier.
              </p>
              <div className="flex flex-wrap gap-3">
                <a href="#products" className="mono inline-flex items-center gap-2 rounded-full bg-lime px-4 py-2.5 text-[10px] text-stone">
                  CROP &amp; CIRP <ArrowUpRight size={13} />
                </a>
                <button
                  onClick={() => openTheater(films.intelligentWorld)}
                  className="mono inline-flex items-center gap-2 rounded-full border border-whiteout/25 py-2 pr-4 pl-2 text-[10px] text-whiteout transition hover:border-lime hover:text-lime"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-lime text-stone">
                    <Play size={11} fill="currentColor" />
                  </span>
                  Watch the film
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
