import { films } from "@/lib/assets";
import { MediaProvider } from "@/lib/media";
import Nav from "@/components/sections/Nav";
import Hero from "@/components/sections/Hero";
import Manifesto from "@/components/sections/Manifesto";
import Products from "@/components/sections/Products";
import Assistant from "@/components/sections/Assistant";
import Embodied from "@/components/sections/Embodied";
import Closing from "@/components/sections/Closing";
import Contact from "@/components/sections/Contact";
import Cinema from "@/components/ui/Cinema";
import Rail from "@/components/ui/Rail";
import SmoothScroll from "@/components/ui/SmoothScroll";
import Theater from "@/components/ui/Theater";

/*
 * Narrative: understand the world → why we build → understand your business
 * (film, CROP & CIRP, assistant) → prevent losses → interact with reality →
 * beyond the screen → act in the physical world → the sky is our starting point.
 */
export default function Home() {
  return (
    <MediaProvider>
      <SmoothScroll />
      <Nav />
      <Rail />
      <Theater />
      <main id="main">
        <Hero />
        <Manifesto />

        <Cinema
          id="business"
          n="02"
          title="Business intelligence"
          film={films.businessIntelligence}
          headline={
            <>
              Your business generates information every day. <span className="text-accent">We help you understand what it means.</span>
            </>
          }
          body="Sales, stock, staff and cash already tell a story. CHIWIQ turns that information into plain-language insight and clear next steps, starting with CROP and CIRP."
          status="live"
          statusNote="Through CROP & CIRP · concept visualisation"
          position="40% 45%"
        />
        <Products />
        <Assistant />

        <Cinema
          id="predictive"
          n="03"
          title="Predictive intelligence"
          film={films.predictiveIntelligence}
          headline={
            <>
              Not every risk comes with a warning. <span className="text-accent">Intelligence helps you see further.</span>
            </>
          }
          body="Computer vision and monitoring can notice what people miss, like a machine running hotter than usual, and flag it for a person to inspect before it becomes an expensive failure."
          status="development"
          statusNote="Computer vision · loss prevention"
          position="55% 45%"
        />

        <Cinema
          id="reality"
          n="04"
          title="Reality as an API"
          film={films.realityAsAnApi}
          headline={
            <>
              Reality is no longer something we simply observe. <span className="text-accent">We can explore, understand and interact with it.</span>
            </>
          }
          body="Our long-term platform thesis: live digital twins of real places that you can question in plain language, replay, simulate and, with permission, connect back to real systems."
          status="research"
          statusNote="Digital twins · platform thesis"
          position="50% 55%"
        />

        <Cinema
          id="spatial"
          n="05"
          title="Spatial intelligence"
          film={films.spatialIntelligence}
          headline={
            <>
              What if intelligence <span className="text-accent">wasn&apos;t confined to a screen?</span>
            </>
          }
          body="Spatial computing lets teams stand around information instead of staring at it: rotating a model with their hands, opening it up, pointing at the part that matters."
          status="concept"
          statusNote="Spatial computing · gesture interfaces"
          position="45% 40%"
        />

        <Embodied />
        <Closing />
      </main>
      <Contact />
    </MediaProvider>
  );
}
