import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { CountUp } from "@/components/motion/CountUp";
import { FlipHeading } from "@/components/motion/FlipHeading";
import { Tilt } from "@/components/motion/Tilt";
import { WordReveal } from "@/components/motion/WordReveal";
import { PlanetSpot } from "@/components/PlanetSpot";
import { facts, profile, timeline } from "@/data";
import photo from "@/assets/bijoy.jpg";

/** The photo is the stem of the logo's i, with the gold bar floating above it */
const Portrait = () => {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotateY = useTransform(scrollYProgress, [0, 0.5, 1], still ? [0, 0, 0] : [-32, 0, 22]);
  const barX = useTransform(scrollYProgress, [0, 0.5, 1], still ? ["0%", "0%", "0%"] : ["2%", "12%", "24%"]);

  return (
    <div ref={ref} className="mx-auto w-full max-w-[27rem] [perspective:1400px]">
      <motion.div className="preserve-3d" style={{ rotateY }}>
        <Tilt max={12}>
          <motion.div
            className="mb-5 h-12 w-[72%] rounded-xl bg-highlight sm:h-14"
            style={{ x: barX, z: 90 }}
            aria-hidden="true"
          />
          <div className="preserve-3d relative">
            <div
              className="absolute inset-0 rounded-[1.75rem] bg-primary"
              style={{ transform: "translate3d(-26px, 26px, -70px)" }}
              aria-hidden="true"
            />
            <img
              src={photo}
              alt={`${profile.name}, arms crossed, in a black shirt`}
              width={900}
              height={900}
              loading="lazy"
              className="relative aspect-[4/5] w-full rounded-[1.75rem] object-cover object-[52%_30%]"
            />
          </div>
        </Tilt>
      </motion.div>
    </div>
  );
};

const Timeline = () => {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });

  return (
    <ol ref={ref} className="relative mt-20 lg:mt-28">
      <span className="absolute bottom-0 left-0 top-0 w-[5px] rounded-sm bg-secondary" aria-hidden="true" />
      <motion.span
        className="absolute bottom-0 left-0 top-0 w-[5px] origin-top rounded-sm bg-highlight"
        style={{ scaleY }}
        aria-hidden="true"
      />
      {timeline.map(({ when, title, place, text }) => (
        <motion.li
          key={title}
          className="group grid gap-x-12 gap-y-2 rounded-r-2xl py-8 pl-8 pr-4 transition-colors duration-300 hover:bg-card sm:pl-12 lg:grid-cols-[12rem_1fr] lg:py-10"
          initial={{ rotateX: -40, opacity: 0, transformPerspective: 1000 }}
          whileInView={{ rotateX: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ type: "spring", stiffness: 80, damping: 16 }}
          style={{ transformOrigin: "50% 0%" }}
        >
          <p className="pt-1 text-lg text-muted-foreground">{when}</p>
          <div>
            <h3 className="display-sm text-xl transition-transform duration-500 group-hover:translate-x-2 sm:text-2xl lg:text-3xl">
              {title}
            </h3>
            <p className="mt-1 text-lg font-semibold text-brand">{place}</p>
            {text && <p className="mt-2 max-w-[42rem] leading-relaxed text-muted-foreground">{text}</p>}
          </div>
        </motion.li>
      ))}
    </ol>
  );
};

export const About = () => (
  <section id="about" className="overflow-x-clip py-20 lg:py-32">
    <div className="wrap">
      <div className="grid items-center gap-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-28">
        <Portrait />
        <div>
          <FlipHeading
            lines={["I lead the team", "and still write", "the code"]}
            className="text-[clamp(2.1rem,5vw,4.5rem)]"
          />
          <WordReveal
            className="mt-8 max-w-[40rem] text-xl leading-relaxed lg:text-2xl lg:leading-relaxed"
            text="I work on both sides of a project: PHP and WordPress on one, JavaScript and React on the other. I take it from requirements and planning to deployment, and I talk to the client directly along the way. Right now I'm learning Laravel, AI and automation."
          />
          <dl className="mt-12 flex flex-wrap gap-x-16 gap-y-8">
            {facts.map(({ value, suffix, label }) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="display text-6xl lg:text-7xl">
                  <CountUp to={value} suffix={suffix} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="relative">
        <Timeline />
        <PlanetSpot tone="gold" className="absolute -right-10 bottom-0 hidden w-52 xl:block" />
      </div>
    </div>
  </section>
);
