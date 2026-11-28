import { films } from "@/lib/assets";
import Nav from "@/components/sections/Nav";
import Hero from "@/components/sections/Hero";
import Story from "@/components/sections/Story";
import Chapter from "@/components/sections/Chapter";
import Products from "@/components/sections/Products";
import Assistant from "@/components/sections/Assistant";
import Embodied from "@/components/sections/Embodied";
import Closing from "@/components/sections/Closing";
import Contact from "@/components/sections/Contact";
import Boot from "@/components/ui/Boot";
import Cursor from "@/components/ui/Cursor";
import Rail from "@/components/ui/Rail";

/*
 * Narrative: understand the world → understand your business (CROP, CIRP,
 * assistant) → prevent losses → interact with reality → beyond the screen →
 * act in the physical world → the sky is our starting point.
 */
export default function Home() {
  return (
    <>
      <Boot />
      <Cursor />
      <Nav />
      <Rail />
      <main id="main">
        <Hero />
        <Story />

        <Chapter
          id="business"
          n="02"
          title="Business intelligence"
          film={films.businessIntelligence}
          headline="Your business generates information every day. We help you understand what it means."
          accent={[9, 10, 11, 12]}
          body="Sales, stock, staff and cash already tell a story. CHIWIQ turns that information into plain-language insight and clear next steps, starting with the platforms below."
          status="live"
          statusNote="Through CROP & CIRP"
          ground="whiteout"
          position="35% 50%"
        />
        <Products />
        <Assistant />

        <Chapter
          id="predictive"
          n="03"
          title="Predictive intelligence"
          film={films.predictiveIntelligence}
          headline="Not every risk comes with a warning. Intelligence helps you see further."
          accent={[10, 11]}
          body="Computer vision and monitoring can notice what people miss: a machine running hotter than usual, a pattern that comes before a failure. The goal is to flag it early, for a person to inspect, before it becomes an expensive problem."
          status="development"
          statusNote="Computer vision · loss prevention"
          ground="stone"
          align="right"
          position="70% 40%"
        />

        <Chapter
          id="reality"
          n="04"
          title="Reality as an API"
          film={films.realityAsAnApi}
          headline="Reality is no longer something we simply observe. It is something we can explore, understand and interact with."
          accent={[13, 14, 15, 16, 17]}
          body="Our long-term platform thesis: live digital twins of real places, which you can question in plain language, replay, simulate and, with permission, connect back to real systems."
          status="research"
          statusNote="Digital twins · platform thesis"
          ground="whiteout"
          position="50% 60%"
        />

        <Chapter
          id="spatial"
          n="05"
          title="Spatial intelligence"
          film={films.spatialIntelligence}
          headline="What if intelligence wasn't confined to a screen?"
          accent={[4, 5, 6, 7]}
          body="Spatial computing lets teams stand around information instead of staring at it: rotating a model with their hands, opening it up, pointing at the part that matters."
          status="concept"
          statusNote="Spatial computing · gesture interfaces"
          ground="stone"
          align="right"
          position="30% 50%"
        />

        <Embodied />
        <Closing />
      </main>
      <Contact />
    </>
  );
}
