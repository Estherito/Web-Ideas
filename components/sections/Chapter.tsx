"use client";
import { useRef, type ReactNode } from "react";
import type { Film as FilmT } from "@/lib/assets";
import { useScrollVars } from "@/lib/scroll";
import Film from "@/components/ui/Film";
import Words from "@/components/ui/Words";
import { Kicker, StatusBadge, type Status } from "@/components/ui/Badges";

/**
 * A film chapter. The section is tall; its viewport sticks while the visitor
 * scrolls. The film opens from a window into full bleed, the headline writes
 * itself word by word, then the supporting copy and status arrive.
 */
export default function Chapter({
  id,
  n,
  title,
  film,
  headline,
  accent = [],
  body,
  status,
  statusNote,
  ground = "whiteout",
  align = "left",
  position,
  children,
}: {
  id: string;
  n: string;
  title: string;
  film: FilmT;
  headline: string;
  accent?: number[];
  body: ReactNode;
  status: Status;
  statusNote?: string;
  ground?: "whiteout" | "stone";
  align?: "left" | "right";
  position?: string;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useScrollVars(ref, 0.3, false, (_p, e) => (ground === "whiteout" && e < 0.85 ? "light" : "dark"));
  const groundCls = ground === "whiteout" ? "bg-whiteout" : "bg-stone";
  const right = align === "right";

  return (
    <section ref={ref} data-tone={ground === "whiteout" ? "light" : "dark"} id={id} aria-labelledby={`${id}-h`} className={`relative h-[260vh] ${groundCls}`}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="frame absolute inset-0">
          <Film film={film} position={position} />
          <div
            className={`absolute inset-0 ${right ? "bg-gradient-to-l" : "bg-gradient-to-r"} from-stone/90 via-stone/45 to-transparent`}
            style={{ opacity: "clamp(0, calc((var(--p, 0) - 0.1) * 4), 1)" }}
          />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-stone/80 to-transparent" />
        </div>

        {/* title card shown while the window is closed */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-[5vh] px-5 md:px-10 ${ground === "whiteout" ? "text-stone" : "text-whiteout"}`}
          style={{ opacity: "calc(1 - var(--e, 0) * 1.6)" }}
        >
          <Kicker n={n} title={title} className="mx-auto max-w-[1680px]" />
        </div>

        <div className={`absolute inset-0 flex items-end px-5 pb-10 md:items-center md:px-10 md:pb-0 ${right ? "justify-end" : ""}`} style={{ opacity: "clamp(0, calc((var(--e, 0) - 0.55) * 3), 1)" }}>
          <div className={`relative w-full max-w-[1680px] ${right ? "md:text-right" : ""} mx-auto`}>
            <div className={`max-w-[min(860px,100%)] text-whiteout ${right ? "md:ml-auto" : ""}`}>
              <div className={`fade-in-late mb-6 flex flex-wrap items-center gap-3 ${right ? "md:justify-end" : ""}`} style={{ ["--at" as string]: 0.1 }}>
                <Kicker n={n} title={title} className="text-whiteout" />
              </div>
              <h2 id={`${id}-h`} className="display text-[10vw] md:text-[5.4vw] lg:text-[4.6vw]">
                <Words text={headline} from={0.14} to={0.48} accent={accent} />
              </h2>
              <div className={`fade-in-late mt-8 flex flex-col gap-5 ${right ? "md:items-end" : ""}`} style={{ ["--at" as string]: 0.55 }}>
                <div className="max-w-xl text-base leading-relaxed text-whiteout/80 md:text-lg">{body}</div>
                <div className={`flex flex-wrap items-center gap-3 ${right ? "md:justify-end" : ""}`}>
                  <StatusBadge status={status} className="text-whiteout" />
                  {statusNote && <span className="mono text-[10px] text-whiteout/55">{statusNote}</span>}
                </div>
                {children}
              </div>
            </div>
          </div>
        </div>

        <div className="brackets inset-6 hidden md:block" style={{ opacity: "clamp(0, calc((var(--p, 0) - 0.3) * 4), 0.9)" }} />
        <div className="mono absolute right-6 bottom-6 hidden text-[9px] text-whiteout/45 md:block" style={{ opacity: "var(--e, 0)" }}>
          Concept visualisation · AI-generated film
        </div>
      </div>
    </section>
  );
}
