import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { WideHeading } from "@/components/motion/WideHeading";
import { stack, type Tool } from "@/data";

const THICK = 16; // plate thickness in px
const SPREAD = 66; // distance between open plates
const LIFT = 96; // extra room above the chosen plate

const tones = {
  ice: { top: "#F2F5FF", front: "#BAC5E8", side: "#93A2D1", icon: "#0A1433" },
  blue: { top: "#2563FF", front: "#1B4BC8", side: "#143A9E", icon: "#FFFFFF" },
  amber: { top: "#FFB020", front: "#D18A0A", side: "#A86C00", icon: "#0A1433" },
  steel: { top: "#4A62B5", front: "#374B90", side: "#2A3B75", icon: "#FFFFFF" },
};

const Icon = ({ tool, className }: { tool: Tool; className?: string }) =>
  tool.path ? (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d={tool.path} />
    </svg>
  ) : null;

type PlateProps = { index: number; active: number; spread: MotionValue<number>; onPick: () => void };

const Plate = ({ index, active, spread, onPick }: PlateProps) => {
  const isActive = index === active;
  const layer = stack[index];
  const tone = tones[layer.tone];
  const icons = layer.tools.filter((tool) => tool.path).slice(0, 9);
  const z = useTransform(spread, (gap) => (stack.length - 1 - index - (stack.length - 1) / 2) * gap);

  return (
    <motion.div className="preserve-3d absolute inset-0" style={{ z }}>
      <motion.div
        className="preserve-3d absolute inset-0 cursor-pointer"
        // Layers above the chosen one lift up so its tools can be seen
        animate={{ z: index < active ? LIFT / 2 : -LIFT / 2, x: isActive ? 18 : 0, y: isActive ? 18 : 0 }}
        whileHover={isActive ? undefined : { x: 12, y: 12 }}
        transition={{ type: "spring", stiffness: 180, damping: 20 }}
        onClick={onPick}
      >
        <div
          className={`absolute inset-0 grid place-items-center gap-3 p-6 sm:p-9 ${icons.length > 4 ? "grid-cols-3" : "grid-cols-2"}`}
          style={{ background: tone.top, color: tone.icon }}
        >
          {icons.map((tool) => (
            <Icon key={tool.name} tool={tool} className="h-9 w-9 sm:h-12 sm:w-12" />
          ))}
        </div>
        {/* Front and right edges of the plate */}
        <div
          className="absolute left-0 top-full w-full origin-top"
          style={{ height: THICK, background: tone.front, transform: "rotateX(-90deg)" }}
        />
        <div
          className="absolute left-full top-0 h-full origin-left"
          style={{ width: THICK, background: tone.side, transform: "rotateY(90deg)" }}
        />
      </motion.div>
    </motion.div>
  );
};

export const SkillsSection = () => {
  const [active, setActive] = useState(1);
  const still = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });

  // The closed block opens into four layers as it comes into view
  const spread = useTransform(progress, [0.35, 1], still ? [SPREAD, SPREAD] : [THICK + 1, SPREAD]);
  const rotateZ = useTransform(progress, [0, 1], still ? [45, 45] : [100, 45]);

  return (
    <section id="skills" className="overflow-x-clip py-20 lg:py-28">
      <div className="wrap">
        <WideHeading lines={["What I", "build with"]} className="text-[clamp(2.4rem,6vw,4.75rem)]" />

        <div className="mt-4 grid items-center gap-6 lg:mt-0 lg:grid-cols-2 lg:gap-16">
          {/* The list on the other side has the same content as text */}
          <div
            ref={ref}
            className="flex h-[26rem] items-center justify-center sm:h-[34rem] lg:order-last"
            aria-hidden="true"
          >
            <motion.div
              className="preserve-3d relative h-52 w-52 sm:h-72 sm:w-72"
              style={{ rotateX: 60, rotateZ, transformPerspective: 2200 }}
            >
              {stack.map((layer, i) => (
                <Plate key={layer.name} index={i} active={active} spread={spread} onPick={() => setActive(i)} />
              ))}
            </motion.div>
          </div>

          <div>
            {stack.map(({ name, text, tone, tools }, i) => {
              const open = i === active;
              return (
                <div key={name} className="border-b border-border last:border-0">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`layer-${i}`}
                      onClick={() => setActive(i)}
                      className="group flex w-full items-center gap-4 py-5 text-left"
                    >
                      <motion.span
                        className="h-5 w-5 shrink-0 rounded-[5px]"
                        style={{ background: tones[tone].top }}
                        animate={{ rotate: open ? 45 : 0, scale: open ? 1.1 : 0.8 }}
                        transition={{ type: "spring", stiffness: 300, damping: 18 }}
                        aria-hidden="true"
                      />
                      <span
                        className={`display-sm text-xl transition-colors sm:text-2xl ${
                          open ? "" : "text-muted-foreground group-hover:text-foreground"
                        }`}
                      >
                        {name}
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        id={`layer-${i}`}
                        initial={{ gridTemplateRows: "0fr" }}
                        animate={{ gridTemplateRows: "1fr" }}
                        exit={{ gridTemplateRows: "0fr" }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="grid"
                      >
                        <div className="min-h-0 overflow-hidden pl-9">
                          <p className="text-muted-foreground">{text}</p>
                          <ul className="mb-7 mt-4 flex flex-wrap gap-2">
                            {tools.map((tool, n) => (
                              <motion.li
                                key={tool.name}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.05 + n * 0.03 }}
                                className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 font-medium"
                              >
                                <Icon tool={tool} className="h-4 w-4 text-sky" />
                                {tool.name}
                              </motion.li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
