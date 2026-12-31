import type { PointerEvent, ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

const spring = { stiffness: 220, damping: 16, mass: 0.5 };

/** Pulls its content a little towards the mouse */
export const Magnetic = ({ children, strength = 0.3 }: { children: ReactNode; strength?: number }) => {
  const still = useReducedMotion();
  const x = useSpring(useMotionValue(0), spring);
  const y = useSpring(useMotionValue(0), spring);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (still || event.pointerType !== "mouse") return;
    const area = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - area.left - area.width / 2) * strength);
    y.set((event.clientY - area.top - area.height / 2) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div className="inline-block" onPointerMove={onPointerMove} onPointerLeave={reset}>
      <motion.div style={{ x, y }}>{children}</motion.div>
    </div>
  );
};
