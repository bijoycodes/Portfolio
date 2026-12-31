import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/** Writes its text letter by letter while `run` is true. The full text always keeps its space, so nothing jumps. */
export const Typed = ({ text, run = true, speed = 26 }: { text: string; run?: boolean; speed?: number }) => {
  const still = useReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
    if (!run || still) return;
    const timer = window.setInterval(() => setCount((n) => (n >= text.length ? n : n + 1)), speed);
    return () => window.clearInterval(timer);
  }, [text, run, speed, still]);

  const shown = still ? text.length : count;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, shown)}
        <span className="opacity-0">{text.slice(shown)}</span>
      </span>
    </>
  );
};
