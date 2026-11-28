import { ArrowUpRight } from "lucide-react";
import { productShots } from "@/lib/assets";
import Reveal from "@/components/ui/Reveal";
import { StatusBadge } from "@/components/ui/Badges";

const PRODUCTS = [
  {
    key: "crop" as const,
    name: "CROP",
    sector: "Retail",
    line: "Every transaction tells a story. CROP helps you understand it.",
    body: "An intelligent retail operating platform that helps businesses manage sales, analyse business information, identify potential losses and make informed decisions.",
    parts: ["Sales management", "Business analysis", "Loss identification", "Decision support"],
  },
  {
    key: "cirp" as const,
    name: "CIRP",
    sector: "Restaurants",
    line: "Every order. Every operation. One intelligent ecosystem.",
    body: "An intelligent restaurant operating platform connecting restaurant operations, kitchen dashboards, self-service kiosks, digital ordering, websites, cash management and business intelligence.",
    parts: ["Self-service kiosks", "Kitchen dashboards", "Digital ordering & websites", "Cash management", "Business intelligence"],
  },
];

function Shot({ ready, src, name }: { ready: boolean; src: string; name: string }) {
  if (ready)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={`${name} product screenshot`} className="h-full w-full object-cover" loading="lazy" />;
  return (
    <div className="flex h-full w-full flex-col justify-between bg-stone p-5 text-whiteout">
      <div className="flex gap-1.5">
        <span className="h-2 w-2 rounded-full bg-whiteout/20" />
        <span className="h-2 w-2 rounded-full bg-whiteout/20" />
        <span className="h-2 w-2 rounded-full bg-whiteout/20" />
      </div>
      <div className="grid flex-1 grid-cols-[1fr_2.4fr] gap-4 py-6" aria-hidden>
        <div className="flex flex-col gap-2.5">
          {[70, 55, 62, 48, 58].map((w, i) => (
            <span key={i} className={`h-2.5 rounded-full ${i === 0 ? "bg-lime/80" : "bg-whiteout/10"}`} style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex flex-1 items-end gap-1.5 rounded-xl bg-whiteout/[0.04] p-3">
            {[30, 45, 38, 60, 52, 70, 64, 82, 76, 90].map((h, i) => (
              <span key={i} className={`flex-1 rounded-sm ${i === 9 ? "bg-lime" : "bg-whiteout/15"}`} style={{ height: `${h}%` }} />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-10 rounded-lg bg-whiteout/[0.06]" />
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-end justify-between gap-4">
        <div className="display text-5xl md:text-6xl">{name}</div>
        <div className="mono text-right text-[10px] text-whiteout/45">Product screenshot<br />coming soon</div>
      </div>
    </div>
  );
}

export default function Products() {
  return (
    <section data-tone="light" id="products" aria-labelledby="products-h" className="relative bg-whiteout text-stone">
      <div className="mx-auto max-w-[1680px] px-5 py-28 md:px-10 md:py-40">
        <Reveal className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <div data-r className="mono text-[11px] text-ash">Products</div>
            <h2 id="products-h" data-r className="display mt-5 text-[12vw] md:text-[6vw]">
              Shipping today.
            </h2>
          </div>
          <p data-r className="max-w-md text-lg leading-relaxed text-ash-dark">
            Two operating platforms, already running real businesses. They are the foundation of everything else on this
            page.
          </p>
        </Reveal>

        <Reveal className="mt-16 grid gap-6 lg:grid-cols-2" stagger={0.15}>
          {PRODUCTS.map((p) => (
            <article key={p.key} data-r className="group flex flex-col overflow-hidden rounded-[28px] bg-whiteout-2">
              <div className="relative aspect-[16/10] overflow-hidden">
                <Shot ready={productShots[p.key].ready} src={productShots[p.key].src} name={p.name} />
              </div>
              <div className="flex flex-1 flex-col gap-6 p-7 md:p-10">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="mono text-[11px] text-ash">{p.sector}</span>
                  <StatusBadge status="live" />
                </div>
                <h3 className="display text-4xl md:text-5xl">{p.line}</h3>
                <p className="max-w-xl leading-relaxed text-ash-dark">{p.body}</p>
                <ul className="flex flex-wrap gap-2">
                  {p.parts.map((x) => (
                    <li key={x} className="rounded-full border border-line-light px-3 py-1.5 text-sm text-ash-dark">
                      {x}
                    </li>
                  ))}
                </ul>
                <a
                  href="#contact"
                  className="mono mt-auto inline-flex w-fit items-center gap-2 rounded-full bg-stone px-5 py-3 text-[11px] text-whiteout transition hover:bg-lime hover:text-stone"
                >
                  Request a {p.name} demo <ArrowUpRight size={14} />
                </a>
              </div>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
