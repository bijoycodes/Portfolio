import { lazy, Suspense } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileText } from "lucide-react";
import { CountUp } from "@/components/motion/CountUp";
import { Magnetic } from "@/components/motion/Magnetic";
import { useAutoplay } from "@/components/motion/useAutoplay";
import { PlanetSpot } from "@/components/PlanetSpot";
import { Button } from "@/components/ui/button";
import { facts, morePlugins, offers, plugins, profile } from "@/data";

// Three.js is large, so the text is on screen before it loads
const HeroCanvas = lazy(() => import("@/components/three/HeroCanvas"));

const numbers = [
  ...facts,
  { value: Object.keys(plugins).length + morePlugins.length, suffix: "", label: "plugins on GitHub" },
];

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
    <section
      id="top"
      ref={ref}
      className="relative flex min-h-[max(100svh,660px)] short:min-h-[100svh] items-end overflow-hidden split:items-center"
    >
      <PlanetSpot kind="crater" ring="bands" drift={[24, 10]} className="absolute left-1/2 top-[14%] hidden w-9 lg:block" />
      <Suspense fallback={null}>
        <HeroCanvas />
      </Suspense>

      {/* Lets the pointer through to the 3D name, except on the text and buttons */}
      <div className="wrap pointer-events-none relative pb-24 pt-[43svh] tablet:pt-[50svh] split:pb-12 split:pt-28 short:pb-10 short:pt-[4.75rem]">
        <div className="split:w-[52%]">
          <h1 className="display text-[clamp(1.6rem,8.3vw,4rem)] split:text-[clamp(1.9rem,4.2vw,4.25rem)]">
            <span className="sr-only">I build WordPress plugins, web apps, mobile apps and AI tools</span>
            <span aria-hidden="true">
              <FlipLine text="I build" delay={0.7} />
              {/* Old and new line lie on top of each other, so nothing below moves */}
              <span className="grid [&>*]:[grid-area:1/1]">
                <AnimatePresence>
                  <FlipLine key={step} text={offers[step].headline} delay={step === 0 && playing ? 0.35 : 0.12} />
                </AnimatePresence>
              </span>
            </span>
          </h1>

          <motion.div
            className="pointer-events-auto mt-4 flex max-w-[34rem] flex-col"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2, ease }}
          >
            {/* The bar of the logo, once for each thing in the headline. It fills until the next one comes. */}
            <div role="group" aria-label="What I build" className="-ml-1 flex">
              {offers.map(({ name }, i) => (
                <button key={name} type="button" aria-label={name} aria-pressed={i === step} onClick={() => pick(i)} className="group px-1 py-3">
                  <span className="block h-[6px] w-10 overflow-hidden rounded-[3px] bg-foreground/20 transition-colors group-hover:bg-foreground/40">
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
                </button>
              ))}
            </div>
            <div className="mt-2 grid text-lg font-semibold leading-snug [&>*]:[grid-area:1/1]">
              <AnimatePresence initial={false}>
                <motion.p
                  key={step}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.2, ease } }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                >
                  {offers[step].text}
                </motion.p>
              </AnimatePresence>
              {/* Keep the height of the longest one, so nothing below moves */}
              {offers.map(({ name, text }) => (
                <p key={name} className="invisible" aria-hidden="true">
                  {text}
                </p>
              ))}
            </div>
            {/* On phones, also sideways, the buttons come first, so they are on the first screen */}
            <p className="order-1 mt-6 leading-relaxed text-muted-foreground split:order-none split:mt-3 short:order-1 short:mt-6 split:text-lg split:leading-relaxed">
              I'm {profile.name}, a full-stack developer in Dhaka. I lead a custom development team, still write code myself,
              and work with clients around the world.
            </p>
            <div className="mt-6 flex short:mt-4 flex-wrap items-center gap-3">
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
            <dl className="order-1 mt-8 flex gap-6 sm:gap-10">
              {numbers.map(({ value, suffix, label }) => (
                <div key={label} className="flex flex-col-reverse justify-end">
                  <dt className="mt-1 max-w-[8.5rem] text-sm leading-snug text-muted-foreground [text-wrap:balance]">{label}</dt>
                  <dd className="display text-2xl split:text-3xl">
                    <CountUp to={value} suffix={suffix} />
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
