import { useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { services } from "@/data";

/** The logo bar as a moving band. It speeds up and leans with the scroll. */
export const Band = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const still = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 200, damping: 40 });
  const skewX = useTransform(velocity, [-2500, 2500], [9, -9], { clamp: true });
  const at = useMotionValue(0);
  const x = useTransform(at, (v) => `${v}%`);

  useAnimationFrame((_, delta) => {
    if (!inView || still) return;
    const step = (Math.min(delta, 50) / 1000) * (2.2 + Math.min(Math.abs(velocity.get()) / 160, 14));
    at.set((at.get() - step) % 25); // four equal copies, so a quarter is one full round
  });

  return (
    <div ref={ref} className="relative z-10 overflow-x-clip py-10 [perspective:900px] lg:py-14">
      <p className="sr-only">{services.join(", ")}</p>
      <motion.div
        aria-hidden="true"
        className="-mx-[4vw] w-[108vw] overflow-hidden bg-highlight py-4 text-highlight-foreground lg:py-5"
        initial={{ rotateX: 70, rotate: -5, opacity: 0 }}
        whileInView={{ rotateX: 0, rotate: -1.8, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 60, damping: 14 }}
      >
        <motion.div className="flex w-max" style={{ x, skewX }}>
          {[0, 1, 2, 3].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {services.map((service) => (
                <span key={service} className="display flex items-center text-2xl sm:text-3xl lg:text-4xl">
                  {service}
                  <span className="mx-7 h-2.5 w-9 rounded-[3px] bg-main lg:mx-10 lg:w-12" />
                </span>
              ))}
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
};
