"use client";
import { useRef } from "react";
import { films } from "@/lib/assets";
import { useMedia } from "@/lib/media";
import { easeInOut, range, useProgress } from "@/lib/progress";
import Film from "@/components/ui/Film";
import { FilmButton, PrimaryLink } from "@/components/ui/Buttons";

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
    <section
      ref={ref}
      id="top"
      data-tone="dark"
      aria-labelledby="hero-h"
      className="relative h-[330vh] bg-stone"
      style={{
        // the opening frame gives the headline a taller bottom bar
        ["--band" as string]: "clamp(34svh, calc(100vw / 2.39), calc(100svh - 470px))",
        ["--bar-top" as string]: "calc((100svh - var(--band)) * 0.24)",
        ["--bar-bottom" as string]: "calc((100svh - var(--band)) * 0.76)",
      }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div ref={film} className="film-center will-change-transform" style={{ transform: "scale(1.25)" }}>
          <Film film={films.intelligentWorld} eager position="45% 45%" />
        </div>

        {/* the knockout: dark plate with letters the film shows through */}
        <div ref={mask} className="knockout absolute inset-0 flex items-center justify-center will-change-transform" style={{ transformOrigin: "47.5% 50%" }} aria-hidden>
          <span className="select-none font-display text-[26vw] leading-none font-semibold tracking-[-0.06em] text-white">CHIWIQ</span>
        </div>

        <div ref={hint} className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-4 pb-10 text-center">
          <p className="t-label text-whiteout/70">Intelligence Without Limits · scroll</p>
          <div className="h-12 w-px overflow-hidden bg-whiteout/20">
            <div className="h-5 w-px animate-[drop_1.8s_ease-in-out_infinite] bg-lime" />
          </div>
        </div>

        {/* letterbox: the opening question */}
        <div ref={top} className="cinema-bar-static absolute inset-x-0 top-0 z-10 flex items-end bg-stone" style={{ transform: "translateY(-100%)" }}>
          <div className="mx-auto flex w-full max-w-[1680px] items-center justify-between px-5 pb-4 md:px-10 md:pb-5">
            <div className="t-label flex items-center gap-3">
              <span className="text-lime">01</span>
              <span className="h-px w-10 bg-whiteout/30" />
              <span className="text-whiteout/70">Intelligent world</span>
            </div>
            <span className="t-label hidden text-whiteout/45 md:inline">6.5244° N · 3.3792° E</span>
          </div>
        </div>
        <div ref={bottom} className="cinema-bar-static absolute inset-x-0 bottom-0 z-10 bg-stone" style={{ transform: "translateY(100%)" }}>
          <div className="mx-auto flex w-full max-w-[1680px] flex-col gap-6 px-5 pt-6 md:gap-7 md:px-10 md:pt-8">
            <h1 id="hero-h" className="t-hero max-w-[18ch] text-whiteout">
              What if you knew before it <span className="text-lime">happened?</span>
            </h1>
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <p className="t-body max-w-xl text-whiteout/70">
                Intelligence that helps you protect what matters: understand your operations, prevent avoidable losses and
                act earlier.
              </p>
              <div className="flex flex-wrap gap-3">
                <PrimaryLink href="#products">Explore CROP &amp; CIRP</PrimaryLink>
                <FilmButton onClick={() => openTheater(films.intelligentWorld)} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
