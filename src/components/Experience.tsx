import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { FlipHeading } from "@/components/motion/FlipHeading";
import { PlanetSpot } from "@/components/PlanetSpot";
import { experience, type Job } from "@/data";

/** One stop on the line: the date on one side and the card on the other. The sides swap at every stop. */
const Stop = ({ job, flip }: { job: Job; flip: boolean }) => (
  <li className="relative grid grid-cols-1 gap-y-4 pl-12 sm:pl-16 lg:grid-cols-2 lg:gap-x-32 lg:pl-0">
    {/* Stop on the line */}
    <span className="absolute left-0 top-1 h-8 w-8 lg:left-1/2 lg:top-8 lg:h-12 lg:w-12 lg:-translate-x-1/2" aria-hidden="true">
      <motion.span
        className={`block h-full w-full rounded-full shadow-[inset_-5px_-5px_9px_rgb(0_0_0/0.35)] ${flip ? "bg-highlight" : "bg-primary"}`}
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ type: "spring", stiffness: 180, damping: 12 }}
      />
    </span>
    {/* From the stop to the card */}
    <motion.span
      className={`absolute top-[3.4rem] hidden h-[5px] w-10 rounded-sm bg-highlight lg:block ${flip ? "right-[calc(50%+1.5rem)] origin-right" : "left-[calc(50%+1.5rem)] origin-left"}`}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      aria-hidden="true"
    />

    <motion.div
      className={`lg:pt-6 ${flip ? "lg:order-2" : "lg:text-right"}`}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ type: "spring", stiffness: 70, damping: 16 }}
    >
      {/* Stays in view next to a long card */}
      <div className="lg:sticky lg:top-28">
        <p className="display text-3xl text-brand sm:text-4xl lg:text-[clamp(2.6rem,4.2vw,4rem)]">{job.when}</p>
        <p className="mt-2 text-lg text-muted-foreground">{job.place}</p>
        <ul className={`mt-5 flex flex-wrap gap-2 ${flip ? "" : "lg:justify-end"}`} aria-label="Skills used">
          {job.skills.map((skill) => (
            <li key={skill} className="chip">
              {skill}
            </li>
          ))}
        </ul>
      </div>
    </motion.div>

    <motion.article
      className={`glass rounded-[1.75rem] p-6 sm:p-9 ${flip ? "lg:order-1" : ""}`}
      initial={{ rotateY: flip ? -35 : 35, opacity: 0, transformPerspective: 1300 }}
      whileInView={{ rotateY: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ type: "spring", stiffness: 65, damping: 16 }}
      style={{ transformOrigin: flip ? "100% 50%" : "0% 50%" }}
    >
      <h3 className="display-sm text-xl sm:text-2xl lg:text-[1.75rem]">{job.title}</h3>
      {job.parts.map(({ name, points }) => (
        <div key={points[0]} className="mt-6">
          {name && <h4 className="font-semibold text-brand">{name}</h4>}
          <ul className={`space-y-2.5 ${name ? "mt-2.5" : ""}`}>
            {points.map((point) => (
              <li key={point} className="flex gap-3.5 leading-relaxed">
                <span className="mt-[0.6em] h-[5px] w-4 shrink-0 rounded-[2px] bg-highlight" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </motion.article>
  </li>
);

export const Experience = () => {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 60%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const top = useTransform(progress, (at) => `${at * 100}%`);
  const rail = "absolute bottom-0 left-[0.84rem] top-0 w-[5px] rounded-sm lg:left-1/2 lg:-translate-x-1/2";

  return (
    <section id="experience" className="overflow-x-clip py-16 lg:py-24">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <FlipHeading lines={["Experience"]} className="text-[clamp(2.3rem,6.2vw,5rem)]" />
            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-muted-foreground">
              From WordPress developer to leading a team, with more than 100 projects on the way.
            </p>
          </div>
          <PlanetSpot kind="saturn" ring="bands" drift={[40, 8]} className="hidden w-28 justify-self-center lg:block" />
        </div>

        <div ref={ref} className="relative mt-14 lg:mt-20">
          <span className={`${rail} bg-secondary`} aria-hidden="true" />
          <div className={rail} aria-hidden="true">
            <motion.span className="absolute inset-0 origin-top rounded-sm bg-highlight" style={{ scaleY: progress }} />
            {/* The logo bar travels down the line with the reader */}
            {!still && (
              <motion.span
                className="absolute left-1/2 z-10 h-3 w-9 -translate-x-1/2 -translate-y-1/2 rounded-[4px] bg-highlight lg:h-4 lg:w-14"
                style={{ top }}
              />
            )}
          </div>
          <ol className="relative space-y-14 pb-6 lg:space-y-20">
            {experience.map((job, i) => (
              <Stop key={job.title} job={job} flip={i % 2 === 1} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
