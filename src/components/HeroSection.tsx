import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WideHeading } from "@/components/motion/WideHeading";
import { profile } from "@/data";

// Three.js is large, so the text is on screen before it loads
const LogoCanvas = lazy(() => import("@/components/three/LogoCanvas"));

export const HeroSection = () => (
  <section id="top" className="relative flex min-h-[max(100svh,680px)] items-end overflow-hidden lg:items-center">
    <Suspense fallback={null}>
      <LogoCanvas />
    </Suspense>

    {/* Lets the pointer through to the 3D logo, except on the text and buttons */}
    <div className="wrap pointer-events-none relative pb-14 pt-[19rem] lg:py-28">
      <div className="lg:max-w-[60%]">
        <WideHeading
          as="h1"
          lines={["I build", "the plugin", "that doesn't", "exist yet."]}
          delay={0.1}
          className="text-[clamp(2.6rem,11.6vw,4.5rem)] lg:text-[clamp(4rem,6.9vw,6.4rem)]"
        />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.75 }}
          className="pointer-events-auto mt-6 max-w-[34rem] lg:mt-8"
        >
          <p className="text-lg leading-relaxed text-muted-foreground lg:text-xl lg:leading-relaxed">
            I'm {profile.name}, a full-stack developer in Dhaka. I lead a custom development team and build WordPress
            plugins, web apps and API integrations for clients around the world.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button variant="primary" size="lg" asChild>
              <a href="#portfolio">See my work</a>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <a href={profile.cv} target="_blank" rel="noopener noreferrer">
                <FileText />
                View my CV
              </a>
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);
