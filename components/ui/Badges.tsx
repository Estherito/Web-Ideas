export type Status = "live" | "development" | "research" | "concept";

const MAP: Record<Status, { label: string; cls: string }> = {
  live: { label: "Available now", cls: "bg-lime text-stone border-lime" },
  development: { label: "In development", cls: "border-lime/60 text-lime" },
  research: { label: "Research & development", cls: "border-current/40" },
  concept: { label: "Future vision", cls: "border-current/40" },
};

export function StatusBadge({ status, className = "" }: { status: Status; className?: string }) {
  const s = MAP[status];
  return (
    <span className={`t-label inline-flex items-center gap-2 rounded-full border px-3 py-1 whitespace-nowrap ${s.cls} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${status === "live" ? "bg-stone" : status === "development" ? "signal bg-lime" : "bg-current"}`} />
      {s.label}
    </span>
  );
}

export function Kicker({ n, title, className = "" }: { n: string; title: string; className?: string }) {
  return (
    <div className={`t-label flex items-center gap-3 ${className}`}>
      <span className="text-lime">{n}</span>
      <span className="h-px w-10 bg-current opacity-30" />
      <span className="opacity-70">{title}</span>
    </div>
  );
}
