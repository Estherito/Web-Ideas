"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Mic, Send } from "lucide-react";
import type { CoreState } from "@/components/three/IntelligenceCore";
import { useIsMobile } from "@/lib/hooks";
import Stage from "@/components/ui/Stage";
import Reveal from "@/components/ui/Reveal";
import { ChapterMark, StatusBadge } from "@/components/ui/Badges";

const IntelligenceCore = dynamic(() => import("@/components/three/IntelligenceCore"), { ssr: false });

const INDUSTRIES = ["Restaurant", "Retail", "Healthcare", "Logistics"] as const;
type Industry = (typeof INDUSTRIES)[number];
const CAPS = ["Loss detection", "Forecasting", "Inventory", "Staff scheduling", "Customer insight", "Compliance"];

const SCRIPT: Record<Industry, { q: string; a: string }[]> = {
  Restaurant: [
    { q: "Why was profit lower last month?", a: "Revenue rose 6%, but three things ate the margin: ₦280,000 in food waste (mostly Friday over-prep), ₦150,000 in manual discounts after 9pm, and a ₦320,000 stock variance on cooking oil and proteins. Want me to draft new prep targets for Friday?" },
    { q: "What should I prepare for this weekend?", a: "Based on the last eight weekends and the public holiday on Monday, expect ~18% more covers on Saturday. I'd increase rice and chicken prep by 15% and keep fish flat — it under-sold the last three weekends." },
    { q: "Where am I losing money right now?", a: "Live: terminal 2 has applied 6 discounts since 9pm, double its usual rate, and the cold room has been open 14 minutes. Both flagged for your review." },
  ],
  Retail: [
    { q: "Which products are costing me sales?", a: "Beverages in aisle 3 sell out by 4pm on Saturdays — an estimated ₦100,000/month in missed sales. Two slow-moving SKUs are tying up ₦210,000 in the stock room." },
    { q: "Did my deliveries match invoices?", a: "Two of eleven deliveries this month were short. Total discrepancy: ₦42,600. I've prepared a report for each supplier." },
    { q: "When do I need more staff on the tills?", a: "Queues exceed 4 minutes between 17:00 and 19:00 on weekdays. Opening a fourth till in that window would roughly halve wait time." },
  ],
  Healthcare: [
    { q: "What's pending for me today?", a: "Seven follow-ups, three referral letters awaiting your signature, and two lab results ready for review. I've ordered them by clinical priority for you to confirm." },
    { q: "Summarise this week's admin load", a: "Admin took ~31% of logged clinical hours this week. Referral paperwork was the largest share — a template could save about 3 hours." },
    { q: "Remind me about overdue reviews", a: "Four patients are overdue for scheduled reviews. I can draft reminder messages for your team to send — nothing goes out without approval." },
  ],
  Logistics: [
    { q: "Which routes are least efficient?", a: "Route 4 averages 38% idle time due to two loading-dock bottlenecks. Re-sequencing the Ikeja stops could save ~45 minutes a day." },
    { q: "Any fleet maintenance risks?", a: "Vehicle 12's fuel efficiency has dropped 11% in three weeks — often an early sign of an engine issue. Suggest an inspection before Friday." },
    { q: "How did deliveries perform this week?", a: "94% on time, up from 89%. Late deliveries were concentrated on Thursday afternoons." },
  ],
};

interface Msg {
  role: "user" | "ai";
  text: string;
}

export default function Assistant() {
  const core = useRef<CoreState>("idle");
  const voice = useRef(0);
  const [state, setState] = useState<CoreState>("idle");
  const [industry, setIndustry] = useState<Industry>("Restaurant");
  const [caps, setCaps] = useState<string[]>(["Loss detection", "Forecasting", "Inventory"]);
  const [log, setLog] = useState<Msg[]>([]);
  const [activated, setActivated] = useState(false);
  const timers = useRef<number[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const mobile = useIsMobile();

  const go = (s: CoreState) => {
    core.current = s;
    setState(s);
  };
  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clear, []);
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [log]);

  const ask = (q: string, a: string) => {
    clear();
    setActivated(true);
    setLog((l) => [...l, { role: "user", text: q }]);
    go("listening");
    const T = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
    T(() => go("thinking"), 900);
    T(() => {
      go("responding");
      setLog((l) => [...l, { role: "ai", text: "" }]);
      const words = a.split(" ");
      words.forEach((_, i) =>
        T(() => {
          voice.current = 0.4 + Math.random() * 0.6;
          setLog((l) => {
            const c = [...l];
            c[c.length - 1] = { role: "ai", text: words.slice(0, i + 1).join(" ") };
            return c;
          });
          if (i === words.length - 1)
            T(() => {
              voice.current = 0;
              go("idle");
            }, 500);
        }, i * 55)
      );
    }, 2300);
  };

  const label = { idle: "Awaiting your instructions", listening: "Listening", thinking: "Thinking", responding: "Responding" }[state];

  return (
    <section id="intelligence" aria-labelledby="ai-h" className="relative overflow-hidden border-t border-titanium-line py-32 lg:py-44">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <Reveal className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <ChapterMark n="06" title="Your own intelligence" />
            <h2 id="ai-h" data-r className="font-display mt-8 text-5xl leading-[0.95] font-semibold tracking-tight md:text-8xl">
              Your vision.
              <br />
              <span className="text-lime">Your intelligence.</span>
            </h2>
          </div>
          <div data-r className="max-w-md">
            <StatusBadge status="research" />
            <p className="mt-4 text-lg leading-relaxed text-titanium">
              Imagine intelligence that understands your vision. Now imagine making it your own. Configure a future
              CHIWIQ assistant and ask it something.
            </p>
          </div>
        </Reveal>

        <div className="mt-16 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          {/* core */}
          <div className="hud relative aspect-square max-h-[78vh] w-full overflow-hidden border border-titanium-line bg-[radial-gradient(circle_at_center,#11140b_0%,#060708_65%)] lg:aspect-auto">
            <Stage camera={{ fov: 40, position: [0, -0.25, 4.3] }} fallback={<div className="m-auto mt-[40%] h-40 w-40 rounded-full border border-lime/40" />}>
              <IntelligenceCore state={core} voice={voice} mobile={mobile} />
            </Stage>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6 text-center">
              <div className="font-display text-2xl tracking-wide">Chiwiq Intelligence</div>
              <div className="mono mt-2 text-[11px] text-lime" aria-live="polite">
                {label}
                {state !== "idle" && <span className="blink">_</span>}
              </div>
            </div>
            {!activated && (
              <button
                onClick={() => ask(SCRIPT[industry][0].q, SCRIPT[industry][0].a)}
                className="mono absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border border-lime bg-obsidian/40 px-6 py-3 text-[12px] text-lime backdrop-blur transition hover:bg-lime hover:text-obsidian"
              >
                Activate
              </button>
            )}
            <div className="mono pointer-events-none absolute top-4 left-4 space-y-1 text-[10px] text-titanium-dim">
              {(["idle", "listening", "thinking", "responding"] as const).map((s) => (
                <div key={s} className={state === s ? "text-lime" : ""}>
                  {state === s ? "▸" : " "} {s}
                </div>
              ))}
            </div>
          </div>

          {/* configurator + chat */}
          <div className="flex flex-col gap-4">
            <fieldset className="glass p-5">
              <legend className="mono px-1 text-[10px] text-titanium-dim">01 · Industry</legend>
              <div className="flex flex-wrap gap-2">
                {INDUSTRIES.map((i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setIndustry(i);
                      setLog([]);
                    }}
                    aria-pressed={industry === i}
                    className={`mono border px-3 py-2 text-[11px] transition ${industry === i ? "border-lime bg-lime text-obsidian" : "border-titanium-line text-titanium hover:border-titanium"}`}
                  >
                    {i}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="glass p-5">
              <legend className="mono px-1 text-[10px] text-titanium-dim">02 · Capabilities</legend>
              <div className="flex flex-wrap gap-2">
                {CAPS.map((c) => {
                  const on = caps.includes(c);
                  return (
                    <button
                      key={c}
                      onClick={() => setCaps((x) => (on ? x.filter((y) => y !== c) : [...x, c]))}
                      aria-pressed={on}
                      className={`mono flex items-center gap-2 border px-3 py-2 text-[11px] transition ${on ? "border-lime/60 text-lime" : "border-titanium-line text-titanium-dim"}`}
                    >
                      <span className={`h-2 w-2 border ${on ? "border-lime bg-lime" : "border-titanium-dim"}`} />
                      {c}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <div className="glass flex min-h-[340px] flex-1 flex-col p-5">
              <div className="mono flex items-center justify-between text-[10px] text-titanium-dim">
                <span>03 · Conversation</span>
                <span>Simulated · future concept</span>
              </div>
              <div ref={scroller} className="mt-4 max-h-[300px] flex-1 space-y-3 overflow-y-auto pr-1" aria-live="polite">
                {log.length === 0 && (
                  <p className="text-sm text-titanium-dim">
                    Your {industry.toLowerCase()} assistant is configured with {caps.length || "no"} capabilit
                    {caps.length === 1 ? "y" : "ies"}. Pick a question below.
                  </p>
                )}
                {log.map((m, i) => (
                  <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
                    <p
                      className={`max-w-[90%] px-4 py-3 text-sm leading-relaxed ${
                        m.role === "user" ? "bg-titanium/10 text-paper" : "border-l-2 border-lime text-titanium"
                      }`}
                    >
                      {m.text}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {SCRIPT[industry].map((s) => (
                  <button
                    key={s.q}
                    onClick={() => ask(s.q, s.a)}
                    disabled={state !== "idle"}
                    className="flex items-center gap-2 border border-titanium-line px-3 py-2 text-left text-xs text-titanium transition hover:border-lime hover:text-lime disabled:opacity-40"
                  >
                    <Send size={11} /> {s.q}
                  </button>
                ))}
              </div>
              <div className="mono mt-4 flex items-center gap-2 text-[9px] text-titanium-dim">
                <Mic size={11} /> Voice, permissions and real actions would always require owner approval.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
