export function StatusBadge({ status }: { status: "live" | "development" | "research" }) {
  const map = {
    live: { label: "Available now", cls: "bg-lime text-obsidian border-lime" },
    development: { label: "In development", cls: "text-lime border-lime/50" },
    research: { label: "Research concept", cls: "text-titanium border-titanium/40" },
  } as const;
  const s = map[status];
  return (
    <span className={`mono inline-flex items-center gap-2 border px-2.5 py-1 text-[10px] ${s.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${status === "live" ? "bg-obsidian" : "bg-current"}`} />
      {s.label}
    </span>
  );
}

export function ChapterMark({ n, title }: { n: string; title: string }) {
  return (
    <div data-r className="mono flex items-center gap-4 text-[11px] text-titanium-dim">
      <span className="text-lime">{n}</span>
      <span className="h-px w-12 bg-titanium-line" />
      <span>{title}</span>
    </div>
  );
}
