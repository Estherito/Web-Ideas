import { filmSources, films } from "@/lib/assets";
import Reveal from "@/components/ui/Reveal";
import { StatusBadge, type Status } from "@/components/ui/Badges";

const PILLARS = [
  { t: "Human potential", d: "Give people time and clarity back, so they can do the work only people can do." },
  { t: "Financial protection", d: "Find the avoidable losses hiding inside everyday operations." },
  { t: "Operational efficiency", d: "Turn the information a business already produces into decisions." },
  { t: "Tragedy prevention", d: "See risk earlier, while there is still time to act." },
];

const REEL: { href: string; n: string; t: string; film: (typeof films)[keyof typeof films]; status: Status }[] = [
  { href: "#business", n: "02", t: "Business intelligence", film: films.businessIntelligence, status: "live" },
  { href: "#predictive", n: "03", t: "Predictive intelligence", film: films.predictiveIntelligence, status: "development" },
  { href: "#reality", n: "04", t: "Reality as an API", film: films.realityAsAnApi, status: "research" },
  { href: "#spatial", n: "05", t: "Spatial intelligence", film: films.spatialIntelligence, status: "concept" },
  { href: "#embodied", n: "06", t: "Embodied intelligence", film: films.embodiedIntelligence, status: "concept" },
];

/** Why CHIWIQ exists, then the reel of chapters ahead. */
export default function Manifesto() {
  return (
    <section id="story" data-tone="light" aria-labelledby="why-h" className="relative bg-whiteout text-stone">
      <div className="mx-auto max-w-[1680px] px-5 pt-32 pb-28 md:px-10 md:pt-48">
        <Reveal className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <h2 id="why-h" data-r className="t-chapter blend max-w-[14ch]">
            Our technology is not the <span className="hl">destination.</span>
          </h2>
          <p data-r className="t-body max-w-md text-ash-dark">
            CHIWIQ is an intelligent systems company. We connect digital intelligence with the physical world so people can
            see further, act earlier and achieve more. These are the reasons we build.
          </p>
        </Reveal>

        <Reveal as="ul" className="mt-20 grid gap-px overflow-hidden rounded-[28px] bg-line-light md:grid-cols-2 lg:grid-cols-4" stagger={0.1}>
          {PILLARS.map((p, i) => (
            <li key={p.t} data-r className="flex min-h-[240px] flex-col justify-between gap-10 bg-whiteout-2 p-7 md:p-8">
              <span className="t-label text-ash">0{i + 1}</span>
              <div>
                <h3 className="t-product">{p.t}</h3>
                <p className="t-body mt-3 text-ash-dark">{p.d}</p>
              </div>
            </li>
          ))}
        </Reveal>
      </div>

      {/* reel of what's ahead */}
      <div className="mx-auto max-w-[1680px] px-5 pb-28 md:px-10 md:pb-40">
        <Reveal className="flex items-end justify-between gap-6">
          <h3 data-r className="t-section">The story ahead</h3>
          <p data-r className="t-label hidden text-ash md:block">Five chapters · shipping today to long-term research</p>
        </Reveal>
        <Reveal as="ol" className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-5" stagger={0.08}>
          {REEL.map((r) => (
            <li key={r.n} data-r>
              <a href={r.href} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-stone">
                  {r.film.ready ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={filmSources(r.film).posterMobile}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-center">
                      <span className="t-label px-4 text-whiteout/50">Film in production</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-stone/80 via-transparent to-transparent" />
                  <span className="t-label absolute bottom-4 left-4 text-whiteout">{r.n}</span>
                  <span className="absolute top-3 right-3 h-2 w-2 rounded-full bg-accent opacity-0 transition group-hover:opacity-100" />
                </div>
                <div className="mt-3 flex flex-col gap-2">
                  <span className="text-[17px] font-medium tracking-tight">{r.t}</span>
                  <StatusBadge status={r.status} className="w-fit text-stone" />
                </div>
              </a>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
