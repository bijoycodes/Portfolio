import type { PointerEvent, ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

type TiltProps = { children: ReactNode; className?: string; max?: number };

const spring = { stiffness: 180, damping: 18, mass: 0.6 };

/** Turns its content in 3D towards the mouse. Children can sit at their own depth with translateZ. */
export const Tilt = ({ children, className, max = 9 }: TiltProps) => {
  const still = useReducedMotion();
  const rotateX = useSpring(useMotionValue(0), spring);
  const rotateY = useSpring(useMotionValue(0), spring);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (still || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    rotateY.set(((event.clientX - box.left) / box.width - 0.5) * 2 * max);
    rotateX.set(((event.clientY - box.top) / box.height - 0.5) * -2 * max);
  };

  const reset = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    // The outer box does not move, so the pointer position stays stable while the inner one turns
    <div className={cn("[perspective:1100px]", className)} onPointerMove={onPointerMove} onPointerLeave={reset}>
      <motion.div className="preserve-3d h-full" style={{ rotateX, rotateY }}>
        {children}
      </motion.div>
    </div>
  );
};
