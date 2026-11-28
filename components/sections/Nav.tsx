"use client";
import { useEffect, useRef, useState } from "react";
import { toneAt, type Tone } from "@/lib/progress";
import { useMedia } from "@/lib/media";
import { Menu, X } from "lucide-react";

const links = [
  { href: "#products", label: "Products" },
  { href: "#intelligence", label: "Intelligence" },
  { href: "#story", label: "Research & Innovation" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

/** Wordmark: CHIWIQ with the signal bar under the Q, as on the uniforms in the films. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`relative inline-flex font-display font-semibold tracking-[0.12em] ${className}`}>
      CHIWI<span className="relative">Q<span className="absolute -right-[0.05em] -bottom-[0.18em] h-[0.12em] w-[0.9em] bg-accent" /></span>
    </span>
  );
}

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [pct, setPct] = useState(0);
  const [tone, setTone] = useState<Tone>("dark");
  const { sound, toggleSound } = useMedia();
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const h = document.documentElement.scrollHeight - innerHeight;
        setPct(h > 0 ? scrollY / h : 0);
        requestAnimationFrame(() => setTone(toneAt(innerWidth / 2, 36, header.current)));
      });
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <header ref={header} data-tone={tone} className="fixed inset-x-0 top-0 z-50">
      <nav aria-label="Primary" className={`mx-auto flex h-16 max-w-[1680px] items-center justify-between px-5 transition-colors duration-300 md:h-20 md:px-10 ${tone === "light" ? "text-stone" : "text-whiteout"}`}>
        <a href="#top" aria-label="CHIWIQ home">
          <Logo className="text-[17px]" />
        </a>
        <ul className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="t-nav opacity-75 transition hover:opacity-100">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSound}
            aria-pressed={sound}
            aria-label={sound ? "Turn sound off" : "Turn sound on"}
            className="t-label flex items-center gap-2.5 rounded-full border border-current/25 py-2 pr-4 pl-3 transition hover:border-accent"
          >
            <span className="flex h-3 items-end gap-[2px]" aria-hidden>
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`w-[2px] rounded-full ${sound ? "eq bg-accent" : "bg-current opacity-60"}`}
                  style={{ height: sound ? undefined : "3px", animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </span>
            Sound {sound ? "on" : "off"}
          </button>
          <button className="lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>
      <div className="absolute inset-x-0 top-0 h-[2px]">
        <div className="h-full bg-accent" style={{ width: `${pct * 100}%` }} />
      </div>
      {open && (
        <ul className="flex flex-col gap-1 bg-stone px-5 pt-2 pb-6 lg:hidden">
          {links.map((l) => (
            <li key={l.href}>
              <a onClick={() => setOpen(false)} href={l.href} className="block py-2 font-display text-3xl font-medium tracking-tight text-whiteout">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
