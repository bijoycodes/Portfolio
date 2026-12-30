import { useState } from "react";
import { motion } from "framer-motion";

// Example hours for four weeks of seven days
const hours = [
  [7, 8, 6, 8, 7, 0, 5],
  [8, 6, 8, 7, 8, 0, 4],
  [6, 8, 7, 5, 8, 0, 6],
  [8, 7, 8, 8, 6, 0, 7],
];
const CELL = 30;
const GAP = 7;
const STEP = 8.5; // height in px of one hour

const tones = {
  low: { top: "#3D7BFF", left: "#1E48B8", right: "#2B5FE0" },
  high: { top: "#FFB020", left: "#B87400", right: "#DB8F0C" },
};

/** Month of logged hours as a 3D bar chart */
export const WorkLogDemo = () => {
  const [picked, setPicked] = useState<number | null>(null);
  const width = 7 * CELL + 6 * GAP;
  const depth = 4 * CELL + 3 * GAP;

  return (
    <div className="relative flex h-72 items-center justify-center overflow-hidden">
      <p className="absolute left-6 top-6 text-sm font-semibold text-muted-foreground sm:left-7" aria-hidden="true">
        {picked === null ? "Hours logged each day" : picked === 0 ? "Day off" : `${picked} hours`}
      </p>
      <motion.div
        role="img"
        aria-label="Example: hours logged each day over four weeks, as a 3D bar chart"
        className="preserve-3d relative mt-16 scale-90 sm:scale-100"
        style={{ width, height: depth, rotateX: 58, rotateZ: -38 }}
        initial="flat"
        whileInView="up"
        viewport={{ once: true, amount: 0.6 }}
        onPointerLeave={() => setPicked(null)}
      >
        {hours.flatMap((week, row) =>
          week.map((value, day) => {
            const tone = value >= 8 ? tones.high : tones.low;
            const height = Math.max(value * STEP, 2);
            const side = { height, background: tone.left } as const;
            return (
              <motion.div
                key={`${row}-${day}`}
                className="preserve-3d absolute"
                style={{ left: day * (CELL + GAP), top: row * (CELL + GAP), width: CELL, height: CELL }}
                variants={{ flat: { scaleZ: 0.02 }, up: { scaleZ: 1 } }}
                transition={{ type: "spring", stiffness: 110, damping: 13, delay: (row + day) * 0.055 }}
                onPointerEnter={() => setPicked(value)}
              >
                <div
                  className="absolute inset-0"
                  style={{ background: value ? tone.top : "#24356E", transform: `translateZ(${height}px)` }}
                />
                {/* Front side */}
                <div
                  className="absolute left-0 top-full w-full origin-top"
                  style={{
                    ...side,
                    background: value ? tone.right : "#1b2a5c",
                    transform: `translateZ(${height}px) rotateX(-90deg)`,
                  }}
                />
                {/* Left side */}
                <div
                  className="absolute left-0 top-0 h-full origin-left"
                  style={{
                    width: height,
                    background: value ? tone.left : "#1b2a5c",
                    transform: `translateZ(${height}px) rotateY(90deg)`,
                  }}
                />
              </motion.div>
            );
          }),
        )}
      </motion.div>
    </div>
  );
};
