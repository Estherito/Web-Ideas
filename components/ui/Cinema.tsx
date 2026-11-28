"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Play } from "lucide-react";
import type { Film as FilmT } from "@/lib/assets";
import { useMedia } from "@/lib/media";
import Film from "./Film";
import { StatusBadge, type Status } from "./Badges";

/**
 * A film chapter in "cinema mode": the film runs edge to edge; letterbox bars
 * slide in from the top and bottom when the chapter arrives and carry every
 * word of text, so nothing ever sits on top of the picture.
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
  const progress = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const { openTheater } = useMedia();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.intersectionRatio > 0.55), { threshold: [0, 0.3, 0.55, 0.8, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} id={id} data-tone="dark" aria-labelledby={`${id}-h`} className={`cinema relative h-[100svh] overflow-hidden bg-stone ${on ? "is-on" : ""}`}>
      <div className="cinema-film film-center">
        <Film film={film} position={position} progressRef={progress} />
      </div>
      <div className="cinema-shade pointer-events-none absolute inset-0 bg-stone" />

      {/* top bar */}
      <div className="cinema-bar cinema-top absolute inset-x-0 top-0 z-10 flex items-end bg-stone">
        <div className="mx-auto flex w-full max-w-[1680px] items-center justify-between gap-4 px-5 pb-4 md:px-10 md:pb-5">
          <div className="mono flex items-center gap-3 text-[11px] text-whiteout">
            <span className="text-lime">{n}</span>
            <span className="h-px w-10 bg-whiteout/30" />
            <span className="text-whiteout/70">{title}</span>
          </div>
          <div className="flex items-center gap-3">
            {statusNote && <span className="mono hidden text-[10px] text-whiteout/45 md:inline">{statusNote}</span>}
            <StatusBadge status={status} className="text-whiteout" />
          </div>
        </div>
      </div>

      {/* bottom bar */}
      <div className="cinema-bar cinema-bottom absolute inset-x-0 bottom-0 z-10 bg-stone">
        <div className="relative h-px w-full bg-whiteout/10">
          <div ref={progress} className="absolute inset-0 origin-left scale-x-0 bg-lime" />
        </div>
        <div className="mx-auto grid w-full max-w-[1680px] gap-4 px-5 pt-5 md:grid-cols-[1.35fr_1fr] md:gap-12 md:px-10 md:pt-7">
          <h2 id={`${id}-h`} className="display bar-title cinema-line text-[7vw] text-whiteout md:text-[2.5vw]">
            {headline}
          </h2>
          <div className="cinema-line flex flex-col gap-4" style={{ transitionDelay: "0.55s" }}>
            <p className="max-w-lg text-sm leading-relaxed text-whiteout/70 md:text-[15px]">{body}</p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => openTheater(film)}
                className="mono group inline-flex items-center gap-2 rounded-full border border-whiteout/25 py-2 pr-4 pl-2 text-[10px] text-whiteout transition hover:border-lime hover:text-lime"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-lime text-stone">
                  <Play size={11} fill="currentColor" />
                </span>
                Watch the film
              </button>
              {children}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
