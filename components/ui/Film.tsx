"use client";
import { useEffect, useRef, useState } from "react";
import { filmSources, type Film as FilmT } from "@/lib/assets";

/**
 * Cinematic video: WebM + MP4 sources, lighter mobile encode, poster still,
 * lazy loaded, plays only while visible, never plays with reduced motion
 * (the poster becomes the fallback image). Always muted, no audio.
 */
export default function Film({
  film,
  className = "",
  position = "50% 50%",
  eager = false,
}: {
  film: FilmT;
  className?: string;
  position?: string;
  eager?: boolean;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(eager);
  const [still, setStill] = useState(false);
  const [mobile, setMobile] = useState(false);
  const src = filmSources(film);

  useEffect(() => {
    setMobile(matchMedia("(max-width: 768px)").matches);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setStill(true);
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setLoad(true);
        const v = vid.current;
        if (!v) return;
        if (e.isIntersecting) v.play().catch(() => setStill(true));
        else v.pause();
      },
      { rootMargin: "25% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const poster = mobile ? src.posterMobile : src.poster;

  return (
    <div ref={wrap} className={`absolute inset-0 overflow-hidden bg-stone ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt="" aria-hidden className="poster absolute inset-0 h-full w-full object-cover" style={{ objectPosition: position }} />
      {load && !still && (
        <video
          ref={vid}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: position }}
          poster={poster}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          aria-hidden
        >
          {mobile ? (
            <source src={src.mobile} type="video/mp4" />
          ) : (
            <>
              <source src={src.webm} type="video/webm" />
              <source src={src.mp4} type="video/mp4" />
            </>
          )}
        </video>
      )}
    </div>
  );
}
