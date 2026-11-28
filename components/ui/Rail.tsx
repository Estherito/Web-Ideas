"use client";
import { useEffect, useRef, useState } from "react";
import { toneAt, type Tone } from "@/lib/progress";

const ITEMS = [
  { id: "top", label: "Intelligent world" },
  { id: "business", label: "Business intelligence" },
  { id: "intelligence", label: "Your intelligence" },
  { id: "predictive", label: "Predictive intelligence" },
  { id: "reality", label: "Reality as an API" },
  { id: "spatial", label: "Spatial intelligence" },
  { id: "embodied", label: "Embodied intelligence" },
  { id: "about", label: "Starting point" },
];

/** Fixed chapter index on the right edge. */
export default function Rail() {
  const [active, setActive] = useState("top");
  const [tone, setTone] = useState<Tone>("dark");
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        requestAnimationFrame(() => setTone(toneAt(innerWidth - 12, innerHeight / 2, nav.current)));
      });
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ITEMS.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return (
    <nav aria-label="Chapters" ref={nav} data-tone={tone} className={`fixed top-1/2 right-3 z-40 hidden -translate-y-1/2 xl:block ${tone === "light" ? "text-stone" : "text-whiteout"}`}>
      <ol className="flex flex-col items-end gap-3">
        {ITEMS.map((i, k) => (
          <li key={i.id}>
            <a href={`#${i.id}`} className="group flex items-center gap-3" aria-current={active === i.id ? "step" : undefined}>
              <span className={`t-label transition-opacity opacity-0 group-hover:opacity-90`}>
                {String(k + 1).padStart(2, "0")} {i.label}
              </span>
              <span className={`block h-px transition-all duration-500 ${active === i.id ? "w-7 bg-accent" : "w-3 bg-current opacity-40"}`} />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
