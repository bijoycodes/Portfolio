import { lazy, Suspense } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileText } from "lucide-react";
import { Magnetic } from "@/components/motion/Magnetic";
import { useAutoplay } from "@/components/motion/useAutoplay";
import { PlanetSpot } from "@/components/PlanetSpot";
import { Button } from "@/components/ui/button";
import { offers, profile } from "@/data";

// Three.js is large, so the text is on screen before it loads
const HeroCanvas = lazy(() => import("@/components/three/HeroCanvas"));

const SECONDS = 4.5; // time for each offer
const ease = [0.16, 1, 0.3, 1] as const;

/** One line of the headline. Its letters swing up when it comes and fall forward when it goes. */
const FlipLine = ({ text, delay = 0 }: { text: string; delay?: number }) => (
  <motion.span className="block whitespace-nowrap [perspective:700px]" initial="below" animate="show" exit="gone">
    {[...text].map((char, i) => (
      <motion.span
        key={i}
        className="inline-block origin-bottom whitespace-pre"
        variants={{
          below: { rotateX: -100, y: "0.35em", opacity: 0 },
          show: {
            rotateX: 0,
            y: "0em",
            opacity: 1,
            transition: { type: "spring", stiffness: 170, damping: 16, delay: delay + i * 0.02 },
          },
          gone: { rotateX: 90, y: "-0.35em", opacity: 0, transition: { duration: 0.2, delay: i * 0.008 } },
        }}
      >
        {char}
      </motion.span>
    ))}
  </motion.span>
);

export const Hero = () => {
  const { ref, step, pick, playing } = useAutoplay<HTMLElement>(offers.length, SECONDS * 1000);

  return (
    <section id="top" ref={ref} className="relative flex min-h-[max(100svh,700px)] flex-col overflow-hidden">
      <PlanetSpot kind="storm" moon drift={[14, 18]} className="absolute -right-24 top-[24%] hidden w-44 lg:block xl:-right-28 xl:w-60" />
      <PlanetSpot kind="crater" ring="bands" drift={[60, 14]} className="absolute left-[10%] top-[22%] hidden w-14 lg:block" />
      <Suspense fallback={null}>
        <HeroCanvas />
      </Suspense>

      {/* Lets the pointer through to the 3D name, except on the text and buttons. The name fills the space at the top. */}
      <div className="wrap pointer-events-none relative flex grow flex-col items-center pb-24 pt-[max(39svh,17rem)] text-center lg:pb-8">
        <h1 className="display text-[clamp(1.6rem,8.3vw,4rem)] lg:text-[clamp(3.6rem,min(6vw,9.6svh),5.25rem)]">
          <span className="sr-only">I build WordPress plugins, web apps, mobile apps and AI tools</span>
          <span aria-hidden="true">
            <FlipLine text="I build" delay={0.7} />
            {/* Old and new line lie on top of each other, so nothing below moves */}
            <span className="grid justify-items-center [&>*]:[grid-area:1/1]">
              <AnimatePresence>
                <FlipLine key={step} text={offers[step].headline} delay={step === 0 && playing ? 0.35 : 0.12} />
              </AnimatePresence>
            </span>
          </span>
        </h1>

        <motion.div
          className="pointer-events-auto mt-5 max-w-[36rem]"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.1, ease }}
        >
          <p className="text-lg leading-relaxed text-muted-foreground">
            I'm {profile.name}, a full-stack developer in Dhaka. I lead a custom development team, and I still write code
            myself.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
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

        <motion.div
          className="pointer-events-auto mt-auto w-full pt-6"
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.3, ease }}
        >
          <div role="group" aria-label="What I build" className="glass grid grid-cols-2 gap-1 rounded-[1.5rem] p-1.5 text-left lg:grid-cols-4">
            {offers.map(({ name, text }, i) => (
              <button
                key={name}
                type="button"
                aria-pressed={i === step}
                onClick={() => pick(i)}
                className={`relative flex flex-col justify-start rounded-[1.1rem] px-4 pb-3.5 pt-5 text-left transition-colors duration-300 lg:px-5 ${
                  i === step ? "bg-secondary/80" : "text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
                }`}
              >
                {/* The bar of the logo fills until the next one comes */}
                <span className="absolute left-4 top-2.5 h-[4px] w-9 overflow-hidden rounded-[2px] bg-foreground/15 lg:left-5" aria-hidden="true">
                  {i === step && (
                    <motion.span
                      key={String(playing)}
                      className="block h-full w-full origin-left bg-highlight"
                      initial={{ scaleX: playing ? 0 : 1 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: SECONDS, ease: "linear" }}
                    />
                  )}
                </span>
                <span className="block font-semibold text-foreground">{name}</span>
                <span className="mt-0.5 hidden text-sm leading-snug text-muted-foreground lg:block">{text}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
