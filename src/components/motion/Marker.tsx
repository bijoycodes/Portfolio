import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

type Place = { x: number; y: number; width: number; height: number };

/**
 * Slides to the chosen button (or link, with `of="a"`) of a group. Put it inside the group, which needs `relative`.
 * It reads the layout position and not the position on screen, so it is also exact on a tilted 3D screen.
 * (Framer Motion's own `layout` and `layoutId` are not: they measure the tilted shape.)
 */
export const Marker = ({ index, className, of = "button" }: { index: number; className: string; of?: "button" | "a" }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [place, setPlace] = useState<Place | null>(null);

  useLayoutEffect(() => {
    const group = ref.current?.parentElement;
    const button = group?.querySelectorAll<HTMLElement>(of)[index];
    if (!group || !button) return;
    const measure = () =>
      setPlace({ x: button.offsetLeft, y: button.offsetTop, width: button.offsetWidth, height: button.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(group);
    observer.observe(button);
    return () => observer.disconnect();
  }, [index, of]);

  return (
    <span ref={ref} className="pointer-events-none absolute left-0 top-0" aria-hidden="true">
      {place && (
        <motion.span
          className={`absolute left-0 top-0 ${className}`}
          initial={false}
          animate={place}
          transition={{ type: "spring", stiffness: 520, damping: 42 }}
        />
      )}
    </span>
  );
};
