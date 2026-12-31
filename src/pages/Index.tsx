import { About } from "@/components/About";
import { Apps } from "@/components/Apps";
import { Band } from "@/components/Band";
import { Contact } from "@/components/Contact";
import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Intro } from "@/components/Intro";
import { Services } from "@/components/Services";
import { Stack } from "@/components/Stack";
import { Work } from "@/components/Work";

const Index = () => (
  <div className="min-h-screen overflow-x-clip">
    <a
      href="#portfolio"
      className="fixed left-4 top-4 z-[70] -translate-y-24 rounded-lg bg-highlight px-4 py-3 font-semibold text-highlight-foreground focus:translate-y-0"
    >
      Skip to my work
    </a>
    <Intro />
    <Header />
    <main>
      <Hero />
      <Band />
      <Work />
      <Apps />
      <Services />
      <About />
      <Experience />
      <Stack />
      <Education />
      <Contact />
    </main>
    <Footer />
  </div>
);

export default Index;
