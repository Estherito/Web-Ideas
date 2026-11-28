"use client";
import { useEffect, useRef, useState } from "react";
import { toneAt, type Tone } from "@/lib/scroll";
import { Menu, X } from "lucide-react";

const links = [
  { href: "#products", label: "Products" },
  { href: "#intelligence", label: "Intelligence" },
  { href: "#story", label: "Research & Innovation" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

/** Wordmark: CHIWIQ with the lime signal bar under the Q, as on the uniforms in the films. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`relative inline-flex font-display font-bold tracking-[0.14em] ${className}`}>
      CHIWI<span className="relative">Q<span className="absolute -right-[0.05em] -bottom-[0.18em] h-[0.12em] w-[0.9em] bg-lime" /></span>
    </span>
  );
}

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [pct, setPct] = useState(0);
  const [tone, setTone] = useState<Tone>("dark");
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
    <header ref={header} className="fixed inset-x-0 top-0 z-50">
      <nav aria-label="Primary" className={`mx-auto flex h-16 max-w-[1680px] items-center justify-between px-5 transition-colors duration-300 md:h-20 md:px-10 ${tone === "light" ? "text-stone" : "text-whiteout"}`}>
        <a href="#top" aria-label="CHIWIQ home">
          <Logo className="text-base" />
        </a>
        <ul className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="mono text-[11px] opacity-80 transition hover:opacity-100">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <button className="lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>
      <div className="absolute inset-x-0 top-0 h-[2px]">
        <div className="h-full bg-lime" style={{ width: `${pct * 100}%` }} />
      </div>
      {open && (
        <ul className="flex flex-col gap-1 bg-stone px-5 pt-2 pb-6 lg:hidden">
          {links.map((l) => (
            <li key={l.href}>
              <a onClick={() => setOpen(false)} href={l.href} className="display block py-2 text-3xl text-whiteout">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
