import { useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion, useAnimationFrame, useInView, useReducedMotion } from "framer-motion";
import { FlipHeading } from "@/components/motion/FlipHeading";
import { stack, type Tool } from "@/data";

const SLOTS = 12;
const TILE = 118; // px
const RADIUS = Math.round(TILE / 2 / Math.tan(Math.PI / SLOTS)) + 14;

const Icon = ({ tool, className }: { tool: Tool; className?: string }) =>
  tool.path ? (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d={tool.path} />
    </svg>
  ) : null;

/** A turning drum with one ring of tools per group. Drag it, or pick a group to light up its ring. */
const Drum = ({ active, onPick }: { active: number; onPick: (index: number) => void }) => {
  const box = useRef<HTMLDivElement>(null);
  const rings = useRef<(HTMLDivElement | null)[]>([]);
  const inView = useInView(box);
  const still = useReducedMotion();
  const angle = useRef(0);
  const speed = useRef(9);
  const drag = useRef<{ x: number; moved: number } | null>(null);

  useAnimationFrame((_, delta) => {
    if (!inView) return;
    const seconds = Math.min(delta, 50) / 1000;
    if (!drag.current) {
      // A thrown drum slows down to its resting speed
      speed.current += ((still ? 0 : 9) - speed.current) * (1 - Math.exp(-seconds * 1.6));
      angle.current += speed.current * seconds;
    }
    rings.current.forEach((ring, i) => {
      if (ring) ring.style.transform = `rotateY(${angle.current * (i % 2 ? -1 : 1) * (1 + i * 0.12) + i * 17}deg)`;
    });
  });

  const onPointerMove = (event: PointerEvent) => {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x;
    drag.current = { x: event.clientX, moved: drag.current.moved + Math.abs(dx) };
    angle.current += dx * 0.35;
    speed.current = Math.max(-260, Math.min(260, dx * 22));
  };
  const release = () => (drag.current = null);

  return (
    <div
      ref={box}
      data-cursor="Drag"
      className="flex h-[25rem] touch-pan-y select-none items-center justify-center [perspective:1300px] sm:h-[36rem]"
      onPointerDown={(event) => {
        drag.current = { x: event.clientX, moved: 0 };
      }}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      aria-hidden="true"
    >
      <motion.div
        className="preserve-3d relative h-0 w-0"
        initial={{ rotateX: 40, scale: 0.4 }}
        whileInView={{ rotateX: -15, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ type: "spring", stiffness: 45, damping: 13 }}
      >
        <div className="preserve-3d scale-[0.62] sm:scale-100">
          {stack.map((group, row) => {
            const icons = group.tools.filter((tool) => tool.path);
            const lit = row === active;
            return (
              <motion.div
                key={group.name}
                className="preserve-3d absolute"
                animate={{ y: (row - (stack.length - 1) / 2) * (TILE + 14), scale: lit ? 1.1 : 0.94 }}
                transition={{ type: "spring", stiffness: 160, damping: 17 }}
              >
                <div ref={(node) => void (rings.current[row] = node)} className="preserve-3d">
                  {Array.from({ length: SLOTS }, (_, slot) => (
                    <div
                      key={slot}
                      className="preserve-3d absolute"
                      style={{
                        width: TILE - 10,
                        height: TILE,
                        left: -(TILE - 10) / 2,
                        top: -TILE / 2,
                        transform: `rotateY(${(360 / SLOTS) * slot}deg) translateZ(${RADIUS}px)`,
                      }}
                      onClick={() => onPick(row)}
                    >
                      <div
                        className={`backface-hidden absolute inset-0 grid place-items-center rounded-2xl transition-colors duration-500 ${
                          lit ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
                        }`}
                      >
                        <Icon tool={icons[slot % icons.length]} className="h-12 w-12" />
                      </div>
                      {/* Inside of the drum */}
                      <div
                        className={`backface-hidden absolute inset-0 rounded-2xl transition-colors duration-500 ${lit ? "bg-highlight" : "bg-stage"}`}
                        style={{ transform: "rotateY(180deg)" }}
                      />
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};

export const Stack = () => {
  const [active, setActive] = useState(1);

  return (
    <section id="skills" className="overflow-x-clip py-16 lg:py-24">
      <div className="wrap grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <FlipHeading lines={["What I", "build with"]} className="text-[clamp(2.4rem,7vw,5.75rem)]" />
          <div className="glass mt-10 rounded-[1.75rem] px-6 py-2 sm:px-8">
            {stack.map(({ name, text, tools }, i) => {
              const open = i === active;
              return (
                <div key={name} className="border-b border-border last:border-0">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`group-${i}`}
                      onClick={() => setActive(i)}
                      className="group flex w-full items-center gap-4 py-5 text-left"
                    >
                      <span
                        className={`h-2.5 shrink-0 rounded-[3px] transition-all duration-500 ${open ? "w-10 bg-highlight" : "w-4 bg-input group-hover:w-7"}`}
                        aria-hidden="true"
                      />
                      <span
                        className={`display-sm text-xl transition-colors sm:text-2xl ${open ? "" : "text-muted-foreground group-hover:text-foreground"}`}
                      >
                        {name}
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        id={`group-${i}`}
                        className="grid"
                        initial={{ gridTemplateRows: "0fr" }}
                        animate={{ gridTemplateRows: "1fr" }}
                        exit={{ gridTemplateRows: "0fr" }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <div className="min-h-0 overflow-hidden">
                          <p className="text-muted-foreground">{text}</p>
                          <ul className="mb-7 mt-4 flex flex-wrap gap-2 [perspective:600px]">
                            {tools.map((tool, n) => (
                              <motion.li
                                key={tool.name}
                                className="flex items-center gap-2 rounded-lg bg-secondary/70 px-3 py-2 font-medium"
                                initial={{ opacity: 0, rotateX: -80 }}
                                animate={{ opacity: 1, rotateX: 0 }}
                                transition={{ type: "spring", stiffness: 180, damping: 16, delay: 0.05 + n * 0.03 }}
                              >
                                <Icon tool={tool} className="h-4 w-4 text-brand" />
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
        <Drum active={active} onPick={setActive} />
      </div>
    </section>
  );
};
