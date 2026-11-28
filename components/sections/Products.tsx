"use client";
import { useMemo } from "react";
import { restaurantLayout, supermarketLayout } from "@/lib/twins";
import TwinExplorer from "./TwinExplorer";
import Reveal from "@/components/ui/Reveal";
import { ChapterMark, StatusBadge } from "@/components/ui/Badges";
import { assets } from "@/lib/assets";

export function RealityAPI() {
  const layout = useMemo(restaurantLayout, []);
  return (
    <section id="reality" aria-labelledby="reality-h" className="relative py-32 lg:py-44">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <Reveal className="grid gap-10 lg:grid-cols-2 lg:items-end">
          <div>
            <ChapterMark n="03" title="Reality as an API" />
            <h2 id="reality-h" data-r className="font-display mt-8 text-5xl leading-[0.95] font-semibold tracking-tight md:text-7xl">
              Reality is no longer something you simply <span className="text-titanium-metal">observe.</span>
            </h2>
          </div>
          <div>
            <p data-r className="font-display text-3xl text-lime md:text-4xl">It becomes something you can understand.</p>
            <p data-r className="mt-6 max-w-xl text-lg leading-relaxed text-titanium">
              Scroll and watch the same restaurant dissolve from physical space into a living model — every shelf,
              station and terminal becoming a source of truth. Then take control: orbit it, open the kitchen, inspect the
              storage room.
            </p>
          </div>
        </Reveal>
        <div className="mt-16">
          <TwinExplorer layout={layout} label="Restaurant" />
        </div>
      </div>
    </section>
  );
}

export function Crop() {
  const layout = useMemo(supermarketLayout, []);
  return (
    <section id="products" aria-labelledby="crop-h" className="relative border-t border-titanium-line py-32 lg:py-44">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <Reveal className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <ChapterMark n="04" title="Products · Retail" />
            <div data-r className="mt-8 flex items-center gap-4">
              <span className="font-display text-6xl font-bold tracking-tight md:text-8xl">CROP</span>
              <StatusBadge status="live" />
            </div>
            <h2 id="crop-h" data-r className="font-display mt-6 text-3xl leading-tight md:text-4xl">
              Every transaction tells a story. <span className="text-lime">CROP helps you understand it.</span>
            </h2>
            <p data-r className="mt-6 text-lg leading-relaxed text-titanium">
              An intelligent retail operating platform that helps businesses manage sales, analyse business information,
              identify potential losses and make informed decisions.
            </p>
            <ul data-r className="mt-8 space-y-3 text-titanium">
              {["Sales & point of sale", "Inventory and stock movement", "Loss and discrepancy insight", "Business intelligence you can ask questions"].map((f) => (
                <li key={f} className="flex gap-3">
                  <span className="mt-2.5 h-px w-4 shrink-0 bg-lime" /> {f}
                </li>
              ))}
            </ul>
            <div data-r className="mt-10 flex flex-wrap gap-3">
              <a href="#contact" className="mono bg-lime px-6 py-3.5 text-[12px] font-semibold text-obsidian hover:bg-paper">
                Request a CROP demo
              </a>
            </div>
            <ProductShot asset={assets.cropDashboard} label="CROP dashboard" />
          </div>
          <div>
            <TwinExplorer layout={layout} label="Supermarket" autoMorph={false} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ProductShot({ asset, label }: { asset: { src: string; ready: boolean; id: string }; label: string }) {
  if (asset.ready)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={asset.src} alt={label} className="mt-10 w-full border border-titanium-line" loading="lazy" />;
  return (
    <div data-r className="mono mt-10 flex aspect-[16/9] items-center justify-center border border-dashed border-titanium-line text-center text-[10px] leading-5 text-titanium-dim">
      <div>
        <div className="text-lime">ASSET {asset.id} · REAL PRODUCT CAPTURE</div>
        {label} screenshot goes here
      </div>
    </div>
  );
}

const CIRP_FLOW = [
  { id: "kiosk", t: "Self-service kiosk", d: "Guest orders and pays. Upsells suggested in context." },
  { id: "kds", t: "Kitchen display", d: "Tickets routed by station, timed, prioritised." },
  { id: "cash", t: "Checkout & cash", d: "Every payment reconciled against every order." },
  { id: "web", t: "Website & digital ordering", d: "Online orders join the same queue as walk-ins." },
  { id: "ai", t: "Intelligence", d: "Waste, voids, discounts and demand — explained in plain language." },
];

export function Cirp() {
  return (
    <section aria-labelledby="cirp-h" className="relative overflow-hidden border-t border-titanium-line py-32 lg:py-44">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <Reveal>
          <ChapterMark n="05" title="Products · Restaurants" />
          <div data-r className="mt-8 flex flex-wrap items-center gap-4">
            <span className="font-display text-6xl font-bold tracking-tight md:text-8xl">CIRP</span>
            <StatusBadge status="live" />
          </div>
          <h2 id="cirp-h" data-r className="font-display mt-6 max-w-5xl text-4xl leading-tight md:text-6xl">
            Every order. Every operation. <span className="text-titanium-metal">One intelligent ecosystem.</span>
          </h2>
          <p data-r className="mt-6 max-w-2xl text-lg leading-relaxed text-titanium">
            An intelligent restaurant operating platform connecting kitchen dashboards, self-service kiosks, digital
            ordering, websites, cash management and business intelligence.
          </p>
        </Reveal>

        <div className="relative mt-20">
          {/* flow line */}
          <svg className="absolute top-[44px] left-0 hidden h-2 w-full lg:block" preserveAspectRatio="none" viewBox="0 0 100 2" aria-hidden>
            <line x1="0" y1="1" x2="100" y2="1" stroke="#2a2e34" strokeWidth="0.4" />
            <line x1="0" y1="1" x2="100" y2="1" stroke="#c8ff00" strokeWidth="0.4" className="flow" vectorEffect="non-scaling-stroke" />
          </svg>
          <Reveal as="ol" className="grid gap-6 lg:grid-cols-5" stagger={0.15}>
            {CIRP_FLOW.map((s, i) => (
              <li key={s.id} data-r className="relative">
                <div
                  className={`relative z-10 flex h-[88px] w-[88px] items-center justify-center border bg-obsidian ${
                    i === CIRP_FLOW.length - 1 ? "border-lime text-lime" : "border-titanium-line text-titanium"
                  }`}
                >
                  <span className="font-display text-3xl">{String(i + 1).padStart(2, "0")}</span>
                  {i === CIRP_FLOW.length - 1 && <span className="absolute inset-0 animate-ping border border-lime/40" />}
                </div>
                <h3 className="font-display mt-6 text-xl">{s.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-titanium-dim">{s.d}</p>
              </li>
            ))}
          </Reveal>
        </div>

        <Reveal className="mt-20 grid gap-6 md:grid-cols-3">
          {[assets.cirpKitchen, assets.cirpKiosk, assets.cirpCash].map((a, i) => (
            <div key={a.id} data-r>
              <ProductShot asset={a} label={["Kitchen display", "Self-service kiosk", "Cash system"][i]} />
            </div>
          ))}
        </Reveal>
        <div className="mt-12">
          <a href="#contact" className="mono bg-lime px-6 py-3.5 text-[12px] font-semibold text-obsidian hover:bg-paper">
            Request a CIRP demo
          </a>
        </div>
      </div>
    </section>
  );
}
