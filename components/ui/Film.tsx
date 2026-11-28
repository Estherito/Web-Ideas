"use client";
import { useEffect, useRef, useState } from "react";
import { filmSources, type Film as FilmT } from "@/lib/assets";
import { useMedia } from "@/lib/media";

/**
 * Cinematic film layer.
 * - Source is attached only when the film nears the viewport (nothing preloads up front).
 * - Plays while visible, pauses otherwise, so only one or two decoders run at once.
 * - Unmuted only when the visitor has turned sound on AND this film is the one on screen.
 * - Reduced motion or blocked autoplay: the poster still stays as the fallback image.
 * - `progressRef` receives a 0..1 playback position (drawn as the accent timeline).
 */
export default function Film({
  film,
  position = "50% 50%",
  eager = false,
  className = "",
  progressRef,
}: {
  film: FilmT;
  position?: string;
  eager?: boolean;
  className?: string;
  progressRef?: React.RefObject<HTMLElement | null>;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(eager);
  const [onScreen, setOnScreen] = useState(false);
  const [still, setStill] = useState(false);
  const [mobile, setMobile] = useState(false);
  const { sound } = useMedia();
  const src = filmSources(film);

  useEffect(() => {
    setMobile(matchMedia("(max-width: 768px)").matches);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setStill(true);
    const el = wrap.current;
    if (!el) return;
    const nearIO = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    const seeIO = new IntersectionObserver(([e]) => setOnScreen(e.intersectionRatio > 0.5), { threshold: [0, 0.5, 1] });
    nearIO.observe(el);
    seeIO.observe(el);
    return () => {
      nearIO.disconnect();
      seeIO.disconnect();
    };
  }, []);

  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    v.muted = !(sound && onScreen);
    if (onScreen) v.play().catch(() => setStill(true));
    else v.pause();
  }, [onScreen, sound, near]);

  const poster = mobile ? src.posterMobile : src.poster;

  return (
    <div ref={wrap} className={`absolute inset-0 overflow-hidden bg-stone ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: position }} />
      {near && !still && (
        <video
          ref={vid}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: position }}
          src={mobile ? src.mobile : src.mp4}
          poster={poster}
          muted
          loop
          playsInline
          preload={eager ? "auto" : "metadata"}
          aria-hidden
          onTimeUpdate={(e) => {
            const el = progressRef?.current;
            const v = e.currentTarget;
            if (el && v.duration) el.style.transform = `scaleX(${v.currentTime / v.duration})`;
          }}
        />
      )}
    </div>
  );
}
