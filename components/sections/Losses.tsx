import { assets } from "@/lib/assets";
import MediaSlot from "@/components/ui/MediaSlot";
import Reveal from "@/components/ui/Reveal";
import Counter from "@/components/ui/Counter";
import { ChapterMark } from "@/components/ui/Badges";

const LOSSES = [
  { k: "Inventory discrepancies", v: 320000, pct: 38 },
  { k: "Food waste", v: 280000, pct: 33 },
  { k: "Excessive discounts", v: 150000, pct: 18 },
  { k: "Stock-out opportunities", v: 100000, pct: 11 },
];

/** Placeholder for Asset 03: an after-hours restaurant, lit by pendant lights. */
function AfterHours() {
  return (
    <div className="absolute inset-0 bg-[#08090a]">
      {[18, 38, 58, 78].map((x, i) => (
        <div
          key={x}
          className="absolute top-0 origin-top"
          style={{ left: `${x}%`, animation: `sway ${6 + i}s ease-in-out infinite` }}
        >
          <div className="mx-auto h-[22vh] w-px bg-titanium/20" />
          <div className="h-3 w-10 -translate-x-1/2 rounded-b-full bg-[#2a2620]" />
          <div className="pointer-events-none absolute top-[22vh] left-0 h-[60vh] w-[40vw] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(255,190,120,0.18),transparent_60%)]" />
        </div>
      ))}
      {/* table silhouettes */}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black to-transparent" />
      {[10, 30, 70, 88].map((x) => (
        <div key={x} className="absolute bottom-[18%] h-[3px] w-[10%] bg-[#1a1816]" style={{ left: `${x}%` }} />
      ))}
      {/* laptop glow where the owner sits */}
      <div className="absolute bottom-[22%] left-[46%] h-24 w-40 bg-[radial-gradient(ellipse,rgba(200,220,255,0.25),transparent_70%)]" />
    </div>
  );
}

export default function Losses() {
  return (
    <section id="story" aria-labelledby="losses-h" className="relative min-h-screen overflow-hidden">
      <MediaSlot asset={assets.restaurantOwner} placeholder={<AfterHours />} />
      <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/85 to-obsidian/30" />
      <div className="relative mx-auto grid max-w-[1600px] gap-16 px-5 py-32 md:px-10 lg:grid-cols-[1.1fr_1fr] lg:py-44">
        <Reveal>
          <ChapterMark n="02" title="The invisible losses" />
          <h2 id="losses-h" data-r className="font-display mt-8 text-5xl leading-[0.95] font-semibold tracking-tight md:text-7xl">
            Not every loss is visible.
          </h2>
          <p data-r className="font-display mt-4 text-3xl text-titanium-dim md:text-5xl">
            Not every risk comes with a warning.
          </p>
          <p data-r className="mt-10 max-w-lg text-lg leading-relaxed text-titanium">
            It&apos;s 11:40pm. The restaurant was full tonight. The till says it was a good month. So why doesn&apos;t
            the bank account agree?
          </p>
          <p data-r className="mt-4 max-w-lg text-lg leading-relaxed text-titanium">
            Most businesses don&apos;t fail from one big mistake. They bleed from a hundred small ones nobody can see.
          </p>
        </Reveal>

        <Reveal className="self-end" stagger={0.08}>
          <div data-r className="glass hud p-6 md:p-8">
            <div className="mono flex items-center justify-between text-[10px] text-titanium-dim">
              <span>Illustrative business scenario</span>
              <span className="text-lime blink">● ANALYSING</span>
            </div>
            <div className="mt-6 border-b border-titanium-line pb-6">
              <div className="mono text-[10px] text-titanium-dim">Monthly revenue</div>
              <div className="font-display mt-1 text-4xl font-medium md:text-5xl">
                <Counter to={12500000} prefix="₦" />
              </div>
            </div>
            <div className="py-6">
              <div className="mono text-[10px] text-[#ff7a52]">Potential avoidable losses</div>
              <div className="font-display mt-1 text-5xl font-semibold text-lime md:text-6xl">
                <Counter to={850000} prefix="₦" duration={2400} />
              </div>
            </div>
            <ul className="space-y-4">
              {LOSSES.map((l) => (
                <li key={l.k} data-r>
                  <div className="flex justify-between text-sm">
                    <span className="text-titanium">{l.k}</span>
                    <span className="font-display tabular-nums">
                      <Counter to={l.v} prefix="₦" />
                    </span>
                  </div>
                  <div className="mt-2 h-[3px] bg-titanium-line">
                    <div className="h-full bg-lime" style={{ width: `${l.pct}%` }} />
                  </div>
                </li>
              ))}
            </ul>
            <p className="mono mt-6 text-[9px] text-titanium-dim">Fictional figures for storytelling purposes.</p>
          </div>
          <p data-r className="font-display mt-8 text-xl text-paper">
            This could be happening in <span className="text-lime">your</span> business. Right now.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
