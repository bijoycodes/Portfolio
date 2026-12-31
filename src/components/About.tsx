import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { CountUp } from "@/components/motion/CountUp";
import { FlipHeading } from "@/components/motion/FlipHeading";
import { Tilt } from "@/components/motion/Tilt";
import { WordReveal } from "@/components/motion/WordReveal";
import { facts, profile } from "@/data";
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

export const About = () => (
  <section id="about" className="overflow-x-clip py-16 lg:py-24">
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
            text="I work on both sides of a project: PHP and WordPress on one, JavaScript and React on the other, and now React Native for mobile apps. I take it from requirements and planning to deployment, and I talk to the client directly along the way."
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
    </div>
  </section>
);
