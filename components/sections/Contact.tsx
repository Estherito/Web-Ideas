import Reveal from "@/components/ui/Reveal";
import { Logo } from "./Nav";

export default function Contact() {
  return (
    <footer id="contact" className="relative border-t border-titanium-line bg-obsidian">
      <div className="mx-auto max-w-[1600px] px-5 py-28 md:px-10">
        <Reveal className="grid gap-px bg-titanium-line md:grid-cols-3">
          {[
            { k: "Available now", t: "CROP & CIRP", d: "See the retail and restaurant platforms working on your business.", cta: "Book a product demo", href: "mailto:hello@chiwiq.com?subject=Product%20demo" },
            { k: "Build with us", t: "Partnerships", d: "Pilot sites, research collaborations and integration partners.", cta: "Start a conversation", href: "mailto:hello@chiwiq.com?subject=Partnership" },
            { k: "Say hello", t: "Contact", d: "Press, careers and everything else.", cta: "hello@chiwiq.com", href: "mailto:hello@chiwiq.com" },
          ].map((c) => (
            <a key={c.t} data-r href={c.href} className="group flex min-h-[300px] flex-col justify-between bg-obsidian p-8 transition hover:bg-obsidian-2">
              <div>
                <div className="mono text-[10px] text-lime">{c.k}</div>
                <h3 className="font-display mt-4 text-4xl">{c.t}</h3>
                <p className="mt-3 text-titanium">{c.d}</p>
              </div>
              <span className="mono mt-8 text-[11px] text-paper transition group-hover:text-lime">{c.cta} →</span>
            </a>
          ))}
        </Reveal>
        <div className="mt-20 flex flex-col justify-between gap-6 border-t border-titanium-line pt-8 md:flex-row md:items-center">
          <Logo className="text-sm text-paper" />
          <p className="mono text-[10px] text-titanium-dim">
            Research concepts shown are not commercial products. All figures are illustrative. © {new Date().getFullYear()} CHIWIQ
          </p>
        </div>
      </div>
    </footer>
  );
}
