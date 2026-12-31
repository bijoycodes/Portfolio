import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { FlipHeading } from "@/components/motion/FlipHeading";
import { PlanetSpot } from "@/components/PlanetSpot";
import { services, steps } from "@/data";

/** Four planets on one line. The line fills while the section is scrolled through. */
const Steps = () => {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 26 });

  return (
    <ol ref={ref} className="relative mt-14 grid grid-cols-1 gap-10 lg:mt-16 lg:grid-cols-4 lg:gap-8">
      {/* From the middle of the first planet: down on phones, to the right on large screens */}
      <span className="absolute bottom-0 left-[1.875rem] top-8 w-1 rounded-sm bg-secondary lg:hidden" aria-hidden="true" />
      <motion.span
        className="absolute bottom-0 left-[1.875rem] top-8 w-1 origin-top rounded-sm bg-highlight lg:hidden"
        style={{ scaleY: progress }}
        aria-hidden="true"
      />
      <span className="absolute left-8 right-0 top-[1.875rem] hidden h-1 rounded-sm bg-secondary lg:block" aria-hidden="true" />
      <motion.span
        className="absolute left-8 right-0 top-[1.875rem] hidden h-1 origin-left rounded-sm bg-highlight lg:block"
        style={{ scaleX: progress }}
        aria-hidden="true"
      />
      {steps.map(({ title, text }, i) => (
        <li key={title} className="relative flex gap-6 lg:flex-col">
          <motion.span
            className={`display-sm grid h-16 w-16 shrink-0 place-items-center rounded-full text-2xl shadow-[inset_-9px_-9px_16px_rgb(0_0_0/0.35)] ${
              i % 2 ? "bg-highlight text-highlight-foreground" : "bg-primary text-primary-foreground"
            }`}
            initial={{ scale: 0, rotate: -140 }}
            whileInView={{ scale: 1, rotate: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ type: "spring", stiffness: 140, damping: 13, delay: i * 0.12 }}
            aria-hidden="true"
          >
            {i + 1}
          </motion.span>
          <div className="lg:pr-4">
            <h3 className="display-sm text-2xl">{title}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
};

export const Services = () => (
  <section id="services" className="py-16 lg:py-24">
    <div className="wrap">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <FlipHeading lines={["What I can", "do for you"]} className="text-[clamp(2.3rem,4.7vw,4.2rem)]" />
          <p className="mt-6 max-w-[28rem] text-lg leading-relaxed text-muted-foreground">
            I choose the technology for the project, not the other way around. This is what I work on.
          </p>
          <PlanetSpot kind="mist" ring="thin" drift={[14, 16]} className="ml-24 mt-24 hidden w-32 lg:block" />
        </div>
        <ul className="glass rounded-[1.75rem] p-6 sm:p-10">
          {services.map(({ name, text }) => (
            <motion.li
              key={name}
              className="group relative border-b border-border py-7 first:pt-0 last:border-0 last:pb-0 lg:py-8"
              initial={{ rotateX: -35, opacity: 0, transformPerspective: 1000 }}
              whileInView={{ rotateX: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ type: "spring", stiffness: 90, damping: 17 }}
              style={{ transformOrigin: "50% 0%" }}
            >
              <h3 className="display-sm flex items-center text-2xl lg:text-[1.75rem]">
                <span
                  className="h-2.5 w-0 rounded-[3px] bg-highlight transition-all duration-500 group-hover:mr-4 group-hover:w-9"
                  aria-hidden="true"
                />
                {name}
              </h3>
              <p className="mt-2 max-w-[42rem] text-lg leading-relaxed text-muted-foreground">{text}</p>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="relative mt-24 lg:mt-32">
        <PlanetSpot kind="storm" moon drift={[40, 6]} className="absolute -top-16 right-16 hidden w-32 lg:block" />
        <FlipHeading lines={["How a project goes"]} className="text-[clamp(1.75rem,4vw,3.4rem)]" />
      </div>
      <Steps />
    </div>
  </section>
);
