"use client";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const links = [
  { href: "#top", label: "Home" },
  { href: "#products", label: "Products" },
  { href: "#intelligence", label: "Intelligence" },
  { href: "#research", label: "Research & Innovation" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display inline-flex items-center gap-2 font-bold tracking-[0.18em] ${className}`}>
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
        <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <path d="M16.8 7.6A6.2 6.2 0 1 0 16.8 16.4" fill="none" stroke="#c8ff00" strokeWidth="2.2" strokeLinecap="square" />
        <circle cx="12" cy="12" r="1.6" fill="#c8ff00" />
      </svg>
      CHIWIQ
    </span>
  );
}

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const on = () => {
      setScrolled(window.scrollY > 40);
      const h = document.documentElement.scrollHeight - innerHeight;
      setPct(h > 0 ? window.scrollY / h : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled ? "bg-obsidian/70 backdrop-blur-xl" : ""
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-5 md:px-10">
        <a href="#top" aria-label="CHIWIQ home" className="text-paper">
          <Logo className="text-sm" />
        </a>
        <ul className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="mono text-[11px] text-titanium transition hover:text-lime">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-3">
          <a
            href="#products"
            className="mono hidden border border-lime px-4 py-2 text-[11px] text-lime transition hover:bg-lime hover:text-obsidian sm:inline-block"
          >
            CROP &amp; CIRP →
          </a>
          <button
            className="text-paper lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>
      <div className="h-px w-full bg-titanium-line/60">
        <div className="h-px bg-lime" style={{ width: `${pct * 100}%` }} />
      </div>
      {open && (
        <ul className="flex flex-col gap-1 border-b border-titanium-line bg-obsidian px-5 py-4 lg:hidden">
          {links.map((l) => (
            <li key={l.href}>
              <a onClick={() => setOpen(false)} href={l.href} className="font-display block py-2 text-2xl text-paper">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
