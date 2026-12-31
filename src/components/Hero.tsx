import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import { FlipHeading } from "@/components/motion/FlipHeading";
import { Magnetic } from "@/components/motion/Magnetic";
import { PlanetSpot } from "@/components/PlanetSpot";
import { Button } from "@/components/ui/button";
import { profile } from "@/data";

// Three.js is large, so the text is on screen before it loads
const HeroCanvas = lazy(() => import("@/components/three/HeroCanvas"));

export const Hero = () => (
  <section id="top" className="relative flex min-h-[max(100svh,660px)] items-end overflow-hidden lg:items-center">
    <PlanetSpot kind="storm" moon drift={[14, 18]} className="absolute -bottom-16 -right-24 hidden w-80 lg:block" />
    <PlanetSpot kind="crater" ring="bands" drift={[190, 14]} className="absolute left-[70%] top-[15%] hidden w-11 lg:block" />
    <Suspense fallback={null}>
      <HeroCanvas />
    </Suspense>

    {/* Lets the pointer through to the 3D name, except on the text and buttons */}
    <div className="wrap pointer-events-none relative pb-24 pt-[46svh] lg:py-28">
      <div className="lg:w-[52%]">
        <FlipHeading
          as="h1"
          lines={["I build the", "plugin that", "doesn't exist yet"]}
          delay={0.7}
          className="text-[clamp(2.05rem,9.6vw,4.4rem)] lg:text-[clamp(3.1rem,4.7vw,5rem)]"
        />
        <motion.div
          className="pointer-events-auto mt-6 max-w-[34rem] lg:mt-8"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="text-lg leading-relaxed text-muted-foreground lg:text-xl lg:leading-relaxed">
            I'm {profile.name}, a full-stack developer in Dhaka. I lead a custom development team and build WordPress
            plugins, web apps, mobile apps and API integrations for clients around the world.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic>
              <Button variant="primary" size="lg" asChild>
                <a href="#portfolio">See my work</a>
              </Button>
            </Magnetic>
            <Magnetic>
              <Button variant="outline" size="lg" asChild>
                <a href={profile.cv} target="_blank" rel="noopener noreferrer">
                  <FileText />
                  View my CV
                </a>
              </Button>
            </Magnetic>
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);
