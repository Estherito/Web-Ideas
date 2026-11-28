import { assets, type Asset } from "@/lib/assets";
import MediaSlot from "@/components/ui/MediaSlot";
import Reveal from "@/components/ui/Reveal";
import { ChapterMark, StatusBadge } from "@/components/ui/Badges";

/* ---------- procedural placeholders (pure CSS/SVG, zero downloads) ---------- */

function CrowdViz() {
  return (
    <div className="absolute inset-0 bg-[#08090a]">
      <svg className="absolute inset-0 h-full w-full opacity-60" aria-hidden>
        <defs>
          <pattern id="crowd" width="9" height="9" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="1.1" fill="#6c727a" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#crowd)" />
      </svg>
      <div className="absolute top-[30%] left-[25%] h-[40%] w-[45%] animate-pulse rounded-full bg-[radial-gradient(circle,rgba(200,255,0,0.35),transparent_70%)]" />
      <div className="absolute top-[38%] left-[52%] h-[30%] w-[28%] animate-pulse rounded-full bg-[radial-gradient(circle,rgba(255,170,0,0.55),transparent_70%)] [animation-duration:2.4s]" />
    </div>
  );
}
function FingerprintViz() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-[#08090a]">
      <svg viewBox="0 0 200 200" className="h-[70%] opacity-80" aria-hidden>
        {Array.from({ length: 14 }).map((_, i) => (
          <ellipse key={i} cx="100" cy="100" rx={10 + i * 6} ry={14 + i * 6.5} fill="none" stroke={i % 4 === 0 ? "#c8ff00" : "#2a2e34"} strokeWidth="1" strokeDasharray={`${2 + (i % 3)} ${3 + (i % 5)}`} className="flow" />
        ))}
      </svg>
    </div>
  );
}
function FloodViz() {
  return (
    <div className="absolute inset-0 bg-[#08090a]">
      <svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
        {Array.from({ length: 16 }).map((_, i) => (
          <path key={i} d={`M0 ${40 + i * 12} C 100 ${20 + i * 13}, 200 ${70 + i * 10}, 400 ${30 + i * 12}`} fill="none" stroke={i > 10 ? "#c8ff00" : "#2a2e34"} strokeOpacity={i > 10 ? 0.5 : 1} />
        ))}
        <rect x="0" y="170" width="400" height="60" fill="#c8ff00" opacity="0.08">
          <animate attributeName="y" values="185;160;185" dur="6s" repeatCount="indefinite" />
        </rect>
      </svg>
    </div>
  );
}
function TowerViz() {
  return (
    <div className="absolute inset-0 flex items-end justify-center bg-[#08090a]">
      <svg viewBox="0 0 100 160" className="h-[85%]" aria-hidden>
        <path d="M50 5 L30 155 M50 5 L70 155 M35 120 L65 120 M38 90 L62 90 M41 60 L59 60 M44 30 L56 30 M30 155 L62 90 M70 155 L38 90 M38 90 L59 60 M62 90 L41 60" stroke="#6c727a" strokeWidth="0.8" fill="none" />
        <rect x="52" y="55" width="12" height="12" fill="none" stroke="#ffb000" strokeWidth="0.8">
          <animate attributeName="opacity" values="1;0.2;1" dur="1.4s" repeatCount="indefinite" />
        </rect>
        <line x1="0" x2="100" y1="0" y2="0" stroke="#c8ff00" strokeWidth="0.5" opacity="0.7">
          <animate attributeName="y1" values="5;155;5" dur="5s" repeatCount="indefinite" />
          <animate attributeName="y2" values="5;155;5" dur="5s" repeatCount="indefinite" />
        </line>
      </svg>
    </div>
  );
}
function GridViz({ tag }: { tag: string }) {
  return (
    <div className="absolute inset-0 bg-[#08090a] [background-image:linear-gradient(#15181c_1px,transparent_1px),linear-gradient(90deg,#15181c_1px,transparent_1px)] [background-size:48px_48px]">
      <div className="mono absolute inset-0 flex items-center justify-center text-[10px] text-titanium-dim">{tag}</div>
    </div>
  );
}

/* ---------- Chapter 07 ---------- */

const PREVENTION: { a: Asset; t: string; d: string; benefit: string; viz: React.ReactNode }[] = [
  {
    a: assets.crowdSafety,
    t: "Crowd safety",
    d: "Anonymous movement patterns reveal dangerous density before people feel it.",
    benefit: "Minutes of warning for organisers, without facial recognition.",
    viz: <CrowdViz />,
  },
  {
    a: assets.counterfeit,
    t: "Counterfeit verification",
    d: "A phone camera reads a package's microscopic surface fingerprint.",
    benefit: "Fake medicine stopped at the pharmacy counter, not the hospital bed.",
    viz: <FingerprintViz />,
  },
  {
    a: assets.flood,
    t: "Flood-risk simulation",
    d: "A neighbourhood becomes a terrain model, and the rain becomes a forecast.",
    benefit: "Know which streets flood first — before the season starts.",
    viz: <FloodViz />,
  },
  {
    a: assets.infrastructure,
    t: "Infrastructure inspection",
    d: "Drone vision flags corrosion and fatigue for human engineers to verify.",
    benefit: "Maintenance scheduled before failure, not after.",
    viz: <TowerViz />,
  },
];

export function Prevention() {
  return (
    <section id="research" aria-labelledby="prev-h" className="relative border-t border-titanium-line py-32 lg:py-44">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <Reveal className="grid gap-10 lg:grid-cols-2 lg:items-end">
          <div>
            <ChapterMark n="07" title="Before it becomes a tragedy" />
            <h2 id="prev-h" data-r className="font-display mt-8 text-5xl leading-[0.95] font-semibold tracking-tight md:text-7xl">
              Some losses can be recovered.
              <br />
              <span className="text-titanium-dim">Some cannot.</span>
            </h2>
          </div>
          <div data-r>
            <StatusBadge status="research" />
            <p className="font-display mt-4 text-2xl text-paper md:text-3xl">
              We are building intelligence to help people <span className="text-lime">act earlier.</span>
            </p>
          </div>
        </Reveal>
        <Reveal className="mt-16 grid gap-px bg-titanium-line md:grid-cols-2" stagger={0.1}>
          {PREVENTION.map((p, i) => (
            <article key={p.t} data-r className="group relative min-h-[460px] overflow-hidden bg-obsidian">
              <MediaSlot asset={p.a} placeholder={p.viz} className="transition duration-[1.5s] group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/60 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
                <div className="mono text-[10px] text-lime">07.{i + 1} · Research concept</div>
                <h3 className="font-display mt-3 text-3xl md:text-4xl">{p.t}</h3>
                <p className="mt-3 max-w-md text-titanium">{p.d}</p>
                <p className="mt-4 max-w-md border-l-2 border-lime pl-3 text-sm text-paper">{p.benefit}</p>
              </div>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Chapters 08–10 ---------- */

function Split({
  n,
  chapter,
  title,
  sub,
  body,
  asset,
  tag,
  status,
  flip = false,
  id,
}: {
  n: string;
  chapter: string;
  title: React.ReactNode;
  sub: string;
  body: string;
  asset: Asset;
  tag: string;
  status: "development" | "research";
  flip?: boolean;
  id?: string;
}) {
  return (
    <section id={id} className="relative border-t border-titanium-line">
      <div className={`mx-auto grid max-w-[1600px] lg:grid-cols-2 ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}>
        <div className="relative min-h-[60vh] overflow-hidden lg:min-h-[90vh]">
          <MediaSlot asset={asset} placeholder={<GridViz tag={tag} />} />
        </div>
        <Reveal className="flex flex-col justify-center px-5 py-24 md:px-16">
          <ChapterMark n={n} title={chapter} />
          <h2 data-r className="font-display mt-8 text-4xl leading-[1] font-semibold tracking-tight md:text-6xl">
            {title}
          </h2>
          <p data-r className="font-display mt-6 text-2xl text-lime">{sub}</p>
          <p data-r className="mt-6 max-w-lg text-lg leading-relaxed text-titanium">{body}</p>
          <div data-r className="mt-8">
            <StatusBadge status={status} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Teleport() {
  return (
    <Split
      n="08"
      chapter="Skills without borders"
      title={<>What if expertise could travel without the expert?</>}
      sub="Human capability without geographical boundaries."
      body="Labour Teleportation: a technician in Lagos and a specialist in Lisbon looking at the same live digital twin of the same machine. Augmented guidance on one side, precise inspection on the other."
      asset={assets.labourTeleportation}
      tag="ASSET 11 — REMOTE EXPERT · SHARED TWIN"
      status="research"
    />
  );
}

export function Pontus() {
  return (
    <Split
      n="09"
      chapter="Pontus · Healthcare"
      title={
        <>
          More intelligence.
          <br />
          More time for humanity.
        </>
      }
      sub="Introducing our vision for Pontus."
      body="An intelligent support layer for healthcare professionals — organising information, handling administrative load and surfacing reminders, so clinicians can turn their attention back to the patient in front of them."
      asset={assets.pontus}
      tag="ASSET 12 — CLINICIAN · QUIET INTELLIGENCE"
      status="development"
      flip
    />
  );
}

export function Beyond() {
  const items = [
    { a: assets.spatial, t: "Spatial computing", d: "Reach into a digital twin. Rotate it, open it, ask it questions with your hands." },
    { a: assets.robotics, t: "Service robotics", d: "Physical automation that works alongside people — not instead of them." },
  ];
  return (
    <section aria-labelledby="beyond-h" className="relative border-t border-titanium-line py-32 lg:py-44">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <Reveal>
          <ChapterMark n="10" title="Beyond the screen" />
          <h2 id="beyond-h" data-r className="font-display mt-8 text-5xl leading-[0.95] font-semibold tracking-tight md:text-8xl">
            Intelligence in <span className="text-titanium-metal">every dimension.</span>
          </h2>
        </Reveal>
        <Reveal className="mt-16 grid gap-6 md:grid-cols-2">
          {items.map((it) => (
            <article key={it.t} data-r>
              <div className="relative aspect-[16/10] overflow-hidden border border-titanium-line">
                <MediaSlot asset={it.a} placeholder={<GridViz tag={`ASSET ${it.a.id} — ${it.t.toUpperCase()}`} />} />
              </div>
              <div className="mt-6 flex items-start justify-between gap-6">
                <div>
                  <h3 className="font-display text-2xl">{it.t}</h3>
                  <p className="mt-2 text-titanium">{it.d}</p>
                </div>
                <StatusBadge status="research" />
              </div>
            </article>
          ))}
        </Reveal>
        <div className="mt-20 overflow-hidden border-y border-titanium-line py-6" aria-hidden>
          <div className="marquee font-display flex w-max gap-12 text-3xl whitespace-nowrap text-titanium-dim md:text-5xl">
            {Array.from({ length: 2 }).map((_, k) => (
              <span key={k} className="flex gap-12">
                {["Agentic AI", "Computer vision", "Live digital twins", "Incident reconstruction", "What-if simulation", "Permissioned actions", "Gesture interfaces", "Robotics"].map((w) => (
                  <span key={w} className="flex items-center gap-12">
                    {w} <span className="text-lime">✦</span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
