import { About } from "@/components/About";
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
    <Intro />
    <Header />
    <main>
      <Hero />
      <Band />
      <Work />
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
