"use client";
import type { ReactNode } from "react";
import { ArrowUpRight, Play } from "lucide-react";

/** Primary action: accent pill (whiteout on dark, blackstone on light), Inter 16px. */
export function PrimaryLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} className={`t-button group inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3.5 text-accent-ink transition hover:bg-whiteout ${className}`}>
      {children}
      <ArrowUpRight size={16} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </a>
  );
}

/** Secondary action that opens a film in theater mode. */
export function FilmButton({ onClick, label = "Watch the film", tone = "dark" }: { onClick: () => void; label?: string; tone?: "dark" | "light" }) {
  return (
    <button
      onClick={onClick}
      className={`t-button inline-flex items-center gap-3 rounded-full border py-2 pr-5 pl-2 transition hover:border-accent ${
        tone === "dark" ? "border-whiteout/25 text-whiteout" : "border-stone/20 text-stone"
      }`}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-accent-ink">
        <Play size={13} fill="currentColor" />
      </span>
      {label}
    </button>
  );
}
