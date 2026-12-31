import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";

/**
 * Steps through `count` states while the element is on screen.
 * Stops for good once the visitor picks a state, and never runs with reduced motion.
 */
export const useAutoplay = <T extends HTMLElement>(count: number, ms: number) => {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const still = useReducedMotion();
  const [step, setStep] = useState(0);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!inView || still || touched) return;
    const timer = window.setInterval(() => setStep((s) => (s + 1) % count), ms);
    return () => window.clearInterval(timer);
  }, [count, inView, ms, still, touched]);

  const pick = (next: number) => {
    setTouched(true);
    setStep(next);
  };

  return { ref, step, pick, still, playing: inView && !still && !touched };
};
