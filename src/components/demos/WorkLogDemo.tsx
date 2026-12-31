import { useState } from "react";
import { motion } from "framer-motion";
import { CountUp } from "@/components/motion/CountUp";
import { useAutoplay } from "@/components/motion/useAutoplay";

// Example hours of three people, for four weeks of seven days
const people = [
  {
    name: "Developer",
    hours: [7, 8, 6, 8, 7, 0, 5, 8, 6, 8, 7, 8, 0, 4, 6, 8, 7, 5, 8, 0, 6, 8, 7, 8, 8, 6, 0, 7],
  },
  {
    name: "Designer",
    hours: [4, 6, 8, 5, 3, 0, 0, 6, 8, 8, 4, 6, 0, 2, 8, 5, 4, 8, 7, 0, 0, 3, 6, 5, 8, 8, 0, 4],
  },
  {
    name: "Writer",
    hours: [8, 3, 5, 2, 6, 0, 3, 4, 8, 3, 6, 5, 0, 0, 5, 2, 8, 6, 4, 0, 3, 7, 8, 3, 5, 2, 0, 5],
  },
];
const CELL = 42;
const GAP = 9;
const FULL = 96; // height in px of an eight-hour day

const tones = {
  low: { top: "var(--main)", left: "color-mix(in oklab, var(--main), black 38%)", right: "color-mix(in oklab, var(--main), black 18%)" },
  high: { top: "var(--gold)", left: "color-mix(in oklab, var(--gold), black 32%)", right: "color-mix(in oklab, var(--gold), black 14%)" },
  off: { top: "var(--input)", left: "var(--border)", right: "var(--border)" },
};

/** A month of logged hours as a 3D city. It grows into another shape for every person. */
export const WorkLogDemo = () => {
  const { ref, step, pick } = useAutoplay<HTMLDivElement>(people.length, 3200);
  const [day, setDay] = useState<number | null>(null);
  const { name, hours } = people[step];
  const worked = hours.filter(Boolean);
  const total = worked.reduce((sum, value) => sum + value, 0);

  return (
    <div ref={ref} className="flex h-full min-h-[31rem] flex-col p-3 sm:p-5">
      <div className="flex gap-1 rounded-2xl bg-background p-2" role="group" aria-label="Choose an example person">
        {people.map((person, i) => (
          <button
            key={person.name}
            type="button"
            aria-pressed={i === step}
            onClick={() => pick(i)}
            className={`relative flex-1 rounded-lg px-2 py-2.5 text-sm font-semibold transition-colors ${i === step ? "text-background" : "text-muted-foreground hover:text-foreground"}`}
          >
            {i === step && (
              <motion.span
                layoutId="log-person"
                className="absolute inset-0 rounded-lg bg-foreground"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <span className="relative">{person.name}</span>
          </button>
        ))}
      </div>

      <div className="flex min-h-[17rem] flex-1 items-center justify-center overflow-hidden">
        {/* Its own box, because the animation below sets the transform of the city itself */}
        <div className="scale-[0.72] sm:scale-100">
          <motion.div
            role="img"
            aria-label={`Example: hours the ${name.toLowerCase()} logged each day over four weeks, as a 3D bar chart`}
            className="preserve-3d relative mt-14"
            style={{ width: 7 * CELL + 6 * GAP, height: 4 * CELL + 3 * GAP }}
            initial={{ rotateX: 58, rotateZ: -70 }}
            whileInView={{ rotateX: 58, rotateZ: -38 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ type: "spring", stiffness: 30, damping: 12 }}
            onPointerLeave={() => setDay(null)}
          >
            {hours.map((value, i) => {
              const row = Math.floor(i / 7);
              const column = i % 7;
              const tone = !value ? tones.off : value >= 8 ? tones.high : tones.low;
              const side = "absolute transition-colors duration-500";
              return (
                <motion.div
                  key={i}
                  className="preserve-3d absolute"
                  style={{ left: column * (CELL + GAP), top: row * (CELL + GAP), width: CELL, height: CELL }}
                  initial={{ scaleZ: 0.02 }}
                  animate={{ scaleZ: Math.max(value / 8, 0.03) * (day === i ? 1.25 : 1) }}
                  transition={{ type: "spring", stiffness: 110, damping: 13, delay: day === null ? (row + column) * 0.045 : 0 }}
                  onPointerEnter={() => setDay(i)}
                >
                  <div className={`${side} inset-0`} style={{ background: tone.top, transform: `translateZ(${FULL}px)` }} />
                  <div
                    className={`${side} left-0 top-full w-full origin-top`}
                    style={{ height: FULL, background: tone.right, transform: `translateZ(${FULL}px) rotateX(-90deg)` }}
                  />
                  <div
                    className={`${side} left-0 top-0 h-full origin-left`}
                    style={{ width: FULL, background: tone.left, transform: `translateZ(${FULL}px) rotateY(90deg)` }}
                  />
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { label: "hours in four weeks", value: total },
          { label: "days logged", value: worked.length },
          { label: day === null ? "full days" : hours[day] ? "hours on this day" : "day off", value: day === null ? worked.filter((h) => h >= 8).length : hours[day] },
        ].map(({ label, value }, i) => (
          <div key={i} className="flex flex-col-reverse justify-end rounded-2xl bg-background p-3 sm:p-4">
            <dt className="text-sm leading-tight text-muted-foreground">{label}</dt>
            <dd className="display text-2xl sm:text-3xl">{i < 2 ? <CountUp key={step} to={value} suffix="" /> : value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};
