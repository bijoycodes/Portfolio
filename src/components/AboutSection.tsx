import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { CountUp } from "@/components/motion/CountUp";
import { Tilt } from "@/components/motion/Tilt";
import { WideHeading } from "@/components/motion/WideHeading";
import { facts, profile, timeline } from "@/data";
import { logoShapes, toPath } from "@/lib/logo";
import photo from "@/assets/bijoy.jpg";

/** Photo between two logo brackets, each at its own depth */
const Portrait = () => (
  <Tilt max={14} className="mx-auto w-full max-w-[26rem]">
    <motion.div
      className="preserve-3d relative aspect-[4/5]"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
    >
      <motion.svg
        viewBox="21 4 33 24"
        className="absolute -right-4 -top-9 w-[62%] sm:-right-[4.5rem] sm:-top-14"
        style={{ z: -60 }}
        variants={{ hidden: { x: 120, opacity: 0 }, show: { x: 0, opacity: 1 } }}
        transition={{ type: "spring", stiffness: 80, damping: 14 }}
        aria-hidden="true"
      >
        <path d={toPath(logoShapes.top)} fill="hsl(var(--primary))" />
      </motion.svg>
      <img
        src={photo}
        alt={`${profile.name}, arms crossed, in a black shirt`}
        width={900}
        height={900}
        loading="lazy"
        className="absolute inset-0 h-full w-full rounded-3xl object-cover object-[52%_30%]"
      />
      <motion.svg
        viewBox="21 31 38 29"
        className="absolute -bottom-7 -left-2 w-[34%] sm:-left-10"
        style={{ z: 80 }}
        variants={{ hidden: { x: -120, opacity: 0 }, show: { x: 0, opacity: 1 } }}
        transition={{ type: "spring", stiffness: 80, damping: 14, delay: 0.15 }}
        aria-hidden="true"
      >
        <path d={toPath(logoShapes.bottom)} fill="hsl(var(--highlight))" />
      </motion.svg>
    </motion.div>
  </Tilt>
);

const Timeline = () => {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });

  return (
    <ol ref={ref} className="relative mt-14 space-y-10 pl-9 lg:mt-20">
      <span className="absolute bottom-2 left-[5px] top-2 w-[3px] rounded-full bg-secondary" aria-hidden="true" />
      <motion.span
        className="absolute bottom-2 left-[5px] top-2 w-[3px] origin-top rounded-full bg-highlight"
        style={{ scaleY }}
        aria-hidden="true"
      />
      {timeline.map(({ when, title, place, text }) => (
        <li key={title} className="relative">
          <motion.span
            className="absolute -left-9 top-1.5 h-[13px] w-[13px] rounded-[3px]"
            initial={{ rotate: 0, scale: 0.6, backgroundColor: "#33467F" }}
            whileInView={{ rotate: 135, scale: 1, backgroundColor: "#FFB020" }}
            viewport={{ once: true, margin: "0px 0px -35% 0px" }}
            transition={{ type: "spring", stiffness: 200, damping: 14 }}
            aria-hidden="true"
          />
          <p className="text-muted-foreground">{when}</p>
          <h3 className="mt-1 text-xl font-bold leading-snug">{title}</h3>
          <p className="mt-0.5 font-semibold text-sky">{place}</p>
          {text && <p className="mt-2 max-w-[38rem] leading-relaxed text-muted-foreground">{text}</p>}
        </li>
      ))}
    </ol>
  );
};

export const AboutSection = () => (
  <section id="about" className="overflow-x-clip py-20 lg:py-28">
    <div className="wrap grid gap-20 lg:grid-cols-[0.8fr_1fr] lg:gap-24">
      <div className="lg:sticky lg:top-32 lg:self-start">
        <Portrait />
      </div>

      <div>
        <WideHeading
          lines={["I lead the team", "and still write", "the code"]}
          className="text-[clamp(2.2rem,4.7vw,3.9rem)]"
        />
        <p className="mt-7 max-w-[38rem] text-lg leading-relaxed text-muted-foreground">
          I work on both sides of a project: PHP and WordPress on one, JavaScript and React on the other. I take it from
          requirements and planning to deployment, and I talk to the client directly along the way. Right now I'm
          learning Laravel, AI and automation.
        </p>

        <dl className="mt-10 flex flex-wrap gap-x-14 gap-y-6">
          {facts.map(({ value, suffix, label }) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="display text-5xl">
                <CountUp to={value} suffix={suffix} />
              </dd>
            </div>
          ))}
        </dl>

        <Timeline />
      </div>
    </div>
  </section>
);
