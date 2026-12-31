import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import { FlipHeading } from "@/components/motion/FlipHeading";
import { Magnetic } from "@/components/motion/Magnetic";
import { Button } from "@/components/ui/button";
import { profile } from "@/data";

// Three.js is large, so the text is on screen before it loads
const HeroCanvas = lazy(() => import("@/components/three/HeroCanvas"));

export const Hero = () => (
  <section id="top" className="relative flex min-h-[max(100svh,660px)] items-end overflow-hidden">
    <Suspense fallback={null}>
      <HeroCanvas />
    </Suspense>

    {/* Lets the pointer through to the 3D name, except on the text and buttons */}
    <div className="wrap pointer-events-none relative grid gap-6 pb-28 pt-[42svh] lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16 lg:pb-16">
      <FlipHeading
        as="h1"
        lines={["I build the plugin", "that doesn't exist yet"]}
        delay={0.7}
        className="text-[clamp(1.55rem,7.4vw,3rem)] lg:text-[clamp(2.4rem,3.85vw,3.7rem)]"
      />
      <motion.div
        className="pointer-events-auto max-w-[34rem]"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1.2, ease: [0.16, 1, 0.3, 1] }}
      >
        <p className="text-lg leading-relaxed text-muted-foreground">
          I'm {profile.name}, a full-stack developer in Dhaka. I lead a custom development team and build WordPress
          plugins, web apps and API integrations for clients around the world.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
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
  </section>
);
