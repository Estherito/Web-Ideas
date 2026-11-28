export type Status = "live" | "development" | "research" | "concept";

const MAP: Record<Status, { label: string; cls: string }> = {
  live: { label: "Available now", cls: "bg-accent text-accent-ink border-accent" },
  development: { label: "In development", cls: "border-accent/60 text-accent" },
  research: { label: "Research & development", cls: "border-current/40" },
  concept: { label: "Future vision", cls: "border-current/40" },
};

export function StatusBadge({ status, className = "" }: { status: Status; className?: string }) {
  const s = MAP[status];
  return (
    <span className={`t-label inline-flex items-center gap-2 rounded-full border px-3 py-1 whitespace-nowrap ${s.cls} ${status === "live" ? className.replace(/text-\S+/g, "") : className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${status === "live" ? "bg-accent-ink" : status === "development" ? "signal bg-accent" : "bg-current"}`} />
      {s.label}
    </span>
  );
}

export function Kicker({ n, title, className = "" }: { n: string; title: string; className?: string }) {
  return (
    <div className={`t-label flex items-center gap-3 ${className}`}>
      <span className="text-accent">{n}</span>
      <span className="h-px w-10 bg-current opacity-30" />
      <span className="opacity-70">{title}</span>
    </div>
  );
}
