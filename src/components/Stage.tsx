import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { Solid } from "@/components/motion/Solid";
import { cn } from "@/lib/utils";

type Tone = "main" | "gold";

/** A solid coloured room with a wall, a floor and light from above. Nothing behind it shines through. */
export const Room = ({ tone, className, children, ...rest }: { tone: Tone; className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("room relative isolate overflow-hidden", className)} data-tone={tone} {...rest}>
    {children}
  </div>
);

/** A thick block with an icon that turns slowly in front of the preview */
const Token = ({ icon: Icon, tone }: { icon: LucideIcon; tone: Tone }) => {
  const still = useReducedMotion();
  const gold = tone === "main"; // always the other colour than the room
  const face = gold ? "bg-highlight text-highlight-foreground" : "bg-primary text-primary-foreground";
  const edge = `color-mix(in oklab, var(${gold ? "--gold" : "--main"}), black 32%)`;
  return (
    <div
      className="preserve-3d pointer-events-none absolute -bottom-7 right-1 h-12 w-12 sm:-bottom-8 sm:-right-3 sm:h-16 sm:w-16"
      style={{ transform: "translateZ(45px)" }}
      aria-hidden="true"
    >
      <motion.div
        className={`preserve-3d relative grid h-full w-full place-items-center rounded-2xl ${face}`}
        initial={{ rotateY: -32, rotateX: 10 }}
        animate={still ? {} : { rotateY: [-32, 32, -32], y: [0, -10, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        <Solid depth={18} slice={<span className="block h-full w-full rounded-2xl" style={{ background: edge }} />} />
        <Icon className="h-1/2 w-1/2" strokeWidth={1.9} />
      </motion.div>
    </div>
  );
};

type StageProps = {
  tone: Tone;
  icon: LucideIcon;
  /** Resting angle in degrees. Negative shows the right edge. */
  turn?: number;
  /** false when the preview brings its own 3D objects instead of one screen */
  slab?: boolean;
  className?: string;
  children: ReactNode;
};

const spring = { stiffness: 90, damping: 17, mass: 0.9 };

/** The preview as a thick 3D screen in its own room. It turns to the visitor when the mouse is over it. */
export const Stage = ({ tone, icon, turn = -20, slab = true, className, children }: StageProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const rotateX = useSpring(useMotionValue(still ? 5 : 32), spring);
  const rotateY = useSpring(useMotionValue(still ? turn : turn * 3.4), spring);

  const rest = () => {
    rotateX.set(5);
    rotateY.set(turn);
  };
  useEffect(() => {
    if (!inView) return;
    rotateX.set(5);
    rotateY.set(turn);
  }, [inView, rotateX, rotateY, turn]);

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (still || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    rotateY.set(turn * 0.3 + ((event.clientX - box.left) / box.width - 0.5) * 14);
    rotateX.set(2 - ((event.clientY - box.top) / box.height - 0.5) * 10);
  };

  return (
    <Room
      tone={tone}
      className={cn("flex h-full items-center justify-center px-4 py-12 sm:px-12 sm:py-14 [perspective:1300px]", className)}
      onPointerMove={onPointerMove}
      onPointerLeave={rest}
    >
      <span className="absolute inset-x-[14%] bottom-5 -z-10 h-9 rounded-[50%] bg-black/45 blur-xl" aria-hidden="true" />
      <motion.div ref={ref} className="preserve-3d relative w-full max-w-[33rem]" style={{ rotateX, rotateY }}>
        {slab ? (
          <div className="preserve-3d relative rounded-3xl bg-stage">
            <Solid depth={45} slice={<span className="slab-edge block h-full w-full rounded-3xl" />} />
            {children}
          </div>
        ) : (
          children
        )}
        <Token icon={icon} tone={tone} />
      </motion.div>
    </Room>
  );
};
