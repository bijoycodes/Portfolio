import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { FlipHeading } from "@/components/motion/FlipHeading";
import { PlanetSpot } from "@/components/PlanetSpot";
import { experience } from "@/data";

export const Experience = () => {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });

  return (
    <section id="experience" className="overflow-x-clip py-16 lg:py-24">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-center lg:gap-16">
          <FlipHeading lines={["Experience"]} className="text-[clamp(2.3rem,6.2vw,5rem)]" />
          <PlanetSpot tone="gold" ring drift={[90, 8]} className="hidden w-28 justify-self-center lg:block" />
        </div>

        {/* The line fills while the jobs are scrolled through */}
        <ol ref={ref} className="relative mt-12 space-y-8 pl-8 sm:pl-14 lg:mt-20">
          <span className="absolute bottom-0 left-0 top-0 w-[5px] rounded-sm bg-secondary" aria-hidden="true" />
          <motion.span
            className="absolute bottom-0 left-0 top-0 !mt-0 w-[5px] origin-top rounded-sm bg-highlight"
            style={{ scaleY }}
            aria-hidden="true"
          />
          {experience.map(({ when, title, place, points }) => (
            <motion.li
              key={title}
              className="glass grid gap-x-12 gap-y-4 rounded-[1.75rem] p-6 sm:p-10 lg:grid-cols-[11rem_1fr]"
              initial={{ rotateX: -28, opacity: 0, transformPerspective: 1200 }}
              whileInView={{ rotateX: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ type: "spring", stiffness: 75, damping: 17 }}
              style={{ transformOrigin: "50% 0%" }}
            >
              <p className="display-sm text-xl text-brand">{when}</p>
              <div>
                <h3 className="display-sm text-xl sm:text-2xl lg:text-[1.75rem]">{title}</h3>
                <p className="mt-1.5 text-lg font-semibold text-muted-foreground">{place}</p>
                <ul className="mt-5 space-y-2.5">
                  {points.map((point) => (
                    <li key={point} className="flex gap-3.5 leading-relaxed">
                      <span className="mt-[0.6em] h-[5px] w-4 shrink-0 rounded-[2px] bg-highlight" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
};
