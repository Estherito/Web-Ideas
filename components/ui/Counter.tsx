"use client";
import { useEffect, useState } from "react";
import { useInView } from "@/lib/hooks";

export default function Counter({ to, prefix = "", duration = 1800 }: { to: number; prefix?: string; duration?: number }) {
  const { ref, seen } = useInView<HTMLSpanElement>("0px");
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setV(to);
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / duration);
      setV(Math.round(to * (1 - Math.pow(1 - k, 4))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [seen, to, duration]);
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {v.toLocaleString("en-NG")}
    </span>
  );
}
