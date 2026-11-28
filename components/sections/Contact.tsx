import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import { Logo } from "./Nav";

const CONTACT_EMAIL = "hello@chiwiq.com"; // placeholder — confirm the real address

export default function Contact() {
  const cards = [
    { k: "Available now", t: "Book a demo", d: "See CROP or CIRP working on a business like yours.", subject: "Product demo" },
    { k: "Build with us", t: "Partner", d: "Pilot sites, research collaborations and integration partners.", subject: "Partnership" },
    { k: "Everything else", t: "Say hello", d: "Press, careers and questions.", subject: "Hello" },
  ];
  return (
    <footer data-tone="light" id="contact" className="relative bg-whiteout text-stone">
      <div className="mx-auto max-w-[1680px] px-5 py-28 md:px-10 md:py-36">
        <Reveal>
          <h2 data-r className="display text-[12vw] md:text-[6vw]">
            Let&apos;s build what&apos;s next.
          </h2>
        </Reveal>
        <Reveal className="mt-14 grid gap-4 md:grid-cols-3" stagger={0.1}>
          {cards.map((c) => (
            <a
              key={c.t}
              data-r
              href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(c.subject)}`}
              className="group flex min-h-[260px] flex-col justify-between rounded-[28px] bg-whiteout-2 p-8 transition-colors hover:bg-stone hover:text-whiteout"
            >
              <div>
                <div className="mono text-[10px] text-ash">{c.k}</div>
                <h3 className="display mt-4 text-4xl">{c.t}</h3>
                <p className="mt-3 text-ash-dark transition-colors group-hover:text-whiteout/70">{c.d}</p>
              </div>
              <span className="mono mt-8 inline-flex items-center gap-2 text-[11px]">
                {CONTACT_EMAIL} <ArrowUpRight size={14} className="transition group-hover:text-lime" />
              </span>
            </a>
          ))}
        </Reveal>
        <div className="mt-24 flex flex-col justify-between gap-6 border-t border-line-light pt-8 md:flex-row md:items-center">
          <Logo className="text-lg" />
          <p className="mono max-w-2xl text-[10px] leading-relaxed text-ash">
            Films on this site are AI-generated concept visualisations. Research concepts are labelled and are not commercial
            products. © {new Date().getFullYear()} CHIWIQ
          </p>
        </div>
      </div>
    </footer>
  );
}
