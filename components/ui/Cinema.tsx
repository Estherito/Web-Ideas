"use client";
import { useRef, type ReactNode } from "react";
import type { Film as FilmT } from "@/lib/assets";
import { useMedia } from "@/lib/media";
import { range, useProgress } from "@/lib/progress";
import Film from "./Film";
import { StatusBadge, type Status } from "./Badges";
import { FilmButton } from "./Buttons";

/**
 * A film chapter, told like a documentary:
 *  1. Title card — the chapter headline alone on black (Space Grotesk, 64–80px).
 *  2. The card lifts away; letterbox bars close in and the film settles to full width.
 * Text lives only on the card and in the bars, never on top of the picture.
 */
export default function Cinema({
  id,
  n,
  title,
  film,
  headline,
  body,
  status,
  statusNote,
  position,
  children,
}: {
  id: string;
  n: string;
  title: string;
  film: FilmT;
  headline: ReactNode;
  body: ReactNode;
  status: Status;
  statusNote?: string;
  position?: string;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const { openTheater } = useMedia();

  useProgress(ref, (p) => {
    const lift = range(p, 0.2, 0.34);
    if (card.current) {
      card.current.style.opacity = String(1 - lift);
      card.current.style.transform = `translateY(${-lift * 8}vh)`;
      card.current.style.visibility = lift >= 1 ? "hidden" : "visible";
    }
    ref.current?.classList.toggle("is-on", p > 0.27);
  });

  return (
    <section ref={ref} id={id} data-tone="dark" aria-labelledby={`${id}-h`} className="cinema relative h-[230vh] bg-stone">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="cinema-film film-center">
          <Film film={film} position={position} progressRef={progress} />
        </div>
        <div className="cinema-shade pointer-events-none absolute inset-0 bg-stone" />

        {/* 1 — title card */}
        <div ref={card} className="absolute inset-0 z-20 flex items-center bg-stone will-change-transform">
          <div className="mx-auto w-full max-w-[1680px] px-5 md:px-10">
            <div className="t-label flex items-center gap-3 text-whiteout">
              <span className="text-lime">{n}</span>
              <span className="h-px w-10 bg-whiteout/30" />
              <span className="text-whiteout/60">{title}</span>
            </div>
            <h2 id={`${id}-h`} className="t-chapter mt-8 max-w-[15ch] text-whiteout md:max-w-[17ch]">
              {headline}
            </h2>
          </div>
        </div>

        {/* 2 — letterbox */}
        <div className="cinema-bar cinema-top absolute inset-x-0 top-0 z-10 flex items-end bg-stone">
          <div className="mx-auto flex w-full max-w-[1680px] items-center justify-between gap-4 px-5 pb-4 md:px-10 md:pb-5">
            <div className="t-label flex items-center gap-3">
              <span className="text-lime">{n}</span>
              <span className="h-px w-10 bg-whiteout/30" />
              <span className="text-whiteout/60">{title}</span>
            </div>
            <div className="flex items-center gap-4">
              {statusNote && <span className="t-label hidden text-whiteout/40 md:inline">{statusNote}</span>}
              <StatusBadge status={status} className="text-whiteout" />
            </div>
          </div>
        </div>

        <div className="cinema-bar cinema-bottom absolute inset-x-0 bottom-0 z-10 bg-stone">
          <div className="relative h-px w-full bg-whiteout/10">
            <div ref={progress} className="absolute inset-0 origin-left scale-x-0 bg-lime" />
          </div>
          <div className="cinema-line mx-auto flex w-full max-w-[1680px] flex-col gap-5 px-5 pt-6 md:flex-row md:items-start md:justify-between md:gap-16 md:px-10 md:pt-8">
            <p className="t-body max-w-[46ch] text-whiteout/75">{body}</p>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <FilmButton onClick={() => openTheater(film)} />
              {children}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
