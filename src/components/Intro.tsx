import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const ease = [0.76, 0, 0.24, 1] as const;

/** Opening: the logo bar stretches across the screen, then the two halves part and show the page */
export const Intro = () => {
  const still = useReducedMotion();
  const [done, setDone] = useState(false);
  if (still || done) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[150]" aria-hidden="true">
      {(["top", "bottom"] as const).map((half) => (
        <motion.div
          key={half}
          className={`absolute inset-x-0 h-[50.5%] bg-background ${half === "top" ? "top-0" : "bottom-0"}`}
          initial={{ y: 0 }}
          animate={{ y: half === "top" ? "-101%" : "101%" }}
          transition={{ duration: 0.7, delay: 0.55, ease }}
          onAnimationComplete={() => setDone(true)}
        />
      ))}
      <motion.div
        className="absolute left-0 top-1/2 h-3 w-full bg-highlight"
        initial={{ scaleX: 0.06, y: "-50%" }}
        animate={{ scaleX: [0.06, 1, 1], scaleY: [1, 1, 0] }}
        transition={{ duration: 0.85, times: [0, 0.62, 1], ease }}
      />
    </div>
  );
};
