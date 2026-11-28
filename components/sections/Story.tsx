import Reveal from "@/components/ui/Reveal";
import { StatusBadge, type Status } from "@/components/ui/Badges";

const CHAPTERS: { href: string; n: string; verb: string; t: string; status: Status }[] = [
  { href: "#business", n: "02", verb: "Understand", t: "your business", status: "live" },
  { href: "#predictive", n: "03", verb: "Prevent", t: "avoidable losses", status: "development" },
  { href: "#reality", n: "04", verb: "Interact", t: "with reality", status: "research" },
  { href: "#spatial", n: "05", verb: "Move beyond", t: "the screen", status: "concept" },
  { href: "#embodied", n: "06", verb: "Act", t: "in the physical world", status: "concept" },
];

export default function Story() {
  return (
    <section data-tone="light" id="story" aria-labelledby="story-h" className="relative bg-whiteout text-stone">
      <div className="mx-auto max-w-[1680px] px-5 pt-28 pb-32 md:px-10 md:pt-40 md:pb-44">
        <Reveal className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-end">
          <h2 id="story-h" data-r className="display text-[12vw] md:text-[6.4vw]">
            One story.
            <br />
            <span className="text-ash">Five horizons.</span>
          </h2>
          <p data-r className="max-w-xl text-lg leading-relaxed text-ash-dark lg:justify-self-end">
            Everything we build follows one line. First, help people understand what is happening in their business.
            Then help them see risk earlier. Then let intelligence explore, and eventually act in, the physical world.
            Some of this is shipping today. Some is research. We label which is which.
          </p>
        </Reveal>

        <Reveal as="ol" className="mt-20 border-t border-line-light" stagger={0.08}>
          {CHAPTERS.map((c) => (
            <li key={c.n} data-r className="border-b border-line-light">
              <a
                href={c.href}
                className="group grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3 py-7 transition-colors md:grid-cols-[80px_1fr_auto] md:py-9"
              >
                <span className="mono text-[11px] text-ash">{c.n}</span>
                <span className="display text-[8vw] transition-transform duration-500 group-hover:translate-x-3 md:text-[4.2vw]">
                  {c.verb} <span className="text-ash transition-colors group-hover:text-stone">{c.t}</span>
                  <span className="ml-3 inline-block h-[0.12em] w-0 bg-lime align-middle transition-all duration-500 group-hover:w-[1.2em]" />
                </span>
                <span className="col-start-2 md:col-start-auto">
                  <StatusBadge status={c.status} className="text-stone" />
                </span>
              </a>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
