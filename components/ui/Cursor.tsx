"use client";
import { useEffect, useRef } from "react";

/** Lime precision cursor (fine pointers only). Native cursor stays visible. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const t = e.target as HTMLElement;
      const hot = !!t.closest("a,button,canvas");
      ring.current?.style.setProperty("--s", hot ? "1.8" : "1");
    };
    const loop = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate(${x}px,${y}px)`;
      if (ring.current) ring.current.style.transform = `translate(${rx}px,${ry}px) scale(var(--s,1))`;
      raf = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", move);
    raf = requestAnimationFrame(loop);
    dot.current!.style.opacity = "1";
    ring.current!.style.opacity = "1";
    return () => {
      removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <>
      <div ref={dot} aria-hidden className="pointer-events-none fixed top-0 left-0 z-[95] -mt-[3px] -ml-[3px] h-1.5 w-1.5 bg-lime opacity-0 mix-blend-difference" />
      <div ref={ring} aria-hidden className="pointer-events-none fixed top-0 left-0 z-[95] -mt-4 -ml-4 h-8 w-8 rounded-full border border-lime/50 opacity-0 transition-[scale] duration-300" />
    </>
  );
}
