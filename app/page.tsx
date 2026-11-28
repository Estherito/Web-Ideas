import Nav from "@/components/sections/Nav";
import Hero from "@/components/sections/Hero";
import Losses from "@/components/sections/Losses";
import { RealityAPI, Crop, Cirp } from "@/components/sections/Products";
import Assistant from "@/components/sections/Assistant";
import { Prevention, Teleport, Pontus, Beyond } from "@/components/sections/Research";
import Finale from "@/components/sections/Finale";
import Contact from "@/components/sections/Contact";
import Boot from "@/components/ui/Boot";
import Cursor from "@/components/ui/Cursor";

export default function Home() {
  return (
    <>
      <Boot />
      <Cursor />
      <Nav />
      <main id="main">
        <Hero />
        <Losses />
        <RealityAPI />
        <Crop />
        <Cirp />
        <Assistant />
        <Prevention />
        <Teleport />
        <Pontus />
        <Beyond />
        <Finale />
      </main>
      <Contact />
    </>
  );
}
