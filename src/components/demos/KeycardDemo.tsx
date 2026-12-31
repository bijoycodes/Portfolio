import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Ban, Check } from "lucide-react";
import { Solid } from "@/components/motion/Solid";
import { useAutoplay } from "@/components/motion/useAutoplay";
import { Wordmark } from "@/components/Wordmark";

const apps = [
  { name: "Claude Code", face: "bg-highlight text-highlight-foreground", edge: "bg-[color-mix(in_oklab,var(--gold),black_30%)]" },
  { name: "Cursor", face: "bg-foreground text-background", edge: "bg-[color-mix(in_oklab,var(--foreground),var(--background)_35%)]" },
  { name: "ChatGPT", face: "bg-primary text-primary-foreground", edge: "bg-[color-mix(in_oklab,var(--main),black_35%)]" },
];

// Example requests. The tool names are the real ones of the plugin.
const requests = [
  { app: 0, ask: "Add a welcome banner above the shop", tool: "write-file" },
  { app: 1, ask: "Add a T-shirt in S, M and L for 19.90", tool: "wordpress-api" },
  { app: 2, ask: "Make an About us page", tool: "save-elementor-page" },
  { app: 0, ask: "Bring back the old header", tool: "put-back" },
  { app: 1, ask: "Update all plugins", tool: "run-command" },
  { app: 2, ask: "Upload the new team photo", tool: "upload-media" },
];
type Entry = { id: number; request: (typeof requests)[number]; allowed: boolean };

const ROW = 56; // height of a log row in px
const lit = "saturate(1) brightness(1)";
const dimmed = "saturate(0.15) brightness(0.55)";

/** Three keycards in 3D over a live log. Switch a key off and the requests of that app are refused. */
export const KeycardDemo = () => {
  const { ref, step } = useAutoplay<HTMLDivElement>(100_000, 2300);
  const [front, setFront] = useState(0);
  const [on, setOn] = useState([true, true, true]);
  const [log, setLog] = useState<Entry[]>(() =>
    [2, 1, 0].map((i) => ({ id: -i, request: requests[(i + 3) % 6], allowed: true })),
  );
  const keys = useRef(on);
  const held = useRef(false); // the visitor is using the cards, so they stay where they are
  keys.current = on;

  useEffect(() => {
    if (!step) return;
    const request = requests[(step - 1) % requests.length];
    setLog((entries) => [{ id: step, request, allowed: keys.current[request.app] }, ...entries].slice(0, 3));
    if (!held.current) setFront(request.app);
  }, [step]);

  return (
    <div ref={ref} className="preserve-3d flex min-h-[31rem] flex-col">
      <div
        className="flex min-h-[17rem] flex-1 items-center justify-center pb-8 [perspective:1100px]"
        onPointerEnter={() => (held.current = true)}
        onPointerLeave={() => (held.current = false)}
      >
        <motion.div
          className="preserve-3d relative h-32 w-52 sm:h-44 sm:w-72"
          initial={{ rotateX: 62, rotateZ: -8, rotateY: 0 }}
          whileInView={{ rotateX: 24, rotateZ: -8, rotateY: -26 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ type: "spring", stiffness: 50, damping: 14 }}
        >
          {apps.map((app, i) => {
            const place = (i - front + apps.length) % apps.length; // 0 is the card in front
            return (
              <motion.div
                key={app.name}
                className="preserve-3d absolute inset-0 cursor-pointer"
                initial={false}
                animate={{ z: 90 - place * 85, y: 30 - place * 40, x: -24 + place * 34 }}
                whileHover={{ y: 22 - place * 40 }}
                transition={{ type: "spring", stiffness: 170, damping: 20 }}
                onClick={() => setFront(i)}
              >
                {/* Card thickness */}
                <Solid
                  depth={14}
                  gap={2}
                  slice={
                    <span
                      className={`block h-full w-full rounded-2xl transition-[filter] duration-300 ${app.edge}`}
                      style={{ filter: on[i] ? lit : dimmed }}
                    />
                  }
                />
                <motion.div
                  className={`absolute inset-0 flex flex-col justify-between rounded-2xl p-5 ${app.face}`}
                  animate={{ filter: on[i] ? lit : dimmed }}
                  transition={{ duration: 0.35 }}
                >
                  <div className="flex items-start justify-between">
                    <Wordmark mono className="h-6 w-auto" />
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on[i]}
                      aria-label={`Key for ${app.name}`}
                      onFocus={() => setFront(i)}
                      onClick={(event) => {
                        event.stopPropagation();
                        setFront(i);
                        setOn((all) => all.map((key, k) => (k === i ? !key : key)));
                      }}
                      className="flex h-7 w-12 rounded-full bg-black/25 p-1"
                    >
                      <motion.span
                        className="h-5 w-5 rounded-full bg-white"
                        initial={false}
                        animate={{ x: on[i] ? 20 : 0 }}
                        transition={{ type: "spring", stiffness: 500, damping: 32 }}
                      />
                    </button>
                  </div>
                  <div>
                    <p className="display-sm text-xl sm:text-2xl">{app.name}</p>
                    <p className="mt-0.5 text-sm font-medium opacity-80">{on[i] ? "Key is on" : "Key is off"}</p>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      <div className="preserve-3d relative rounded-2xl bg-background p-4 sm:p-5">
        <Solid depth={24} slice={<span className="slab-edge block h-full w-full rounded-2xl" />} />
        <p className="flex items-center gap-2.5 font-semibold">
          <motion.span
            className="h-2.5 w-2.5 rounded-full bg-highlight"
            animate={{ scale: [1, 1.5, 1] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            aria-hidden="true"
          />
          Log
        </p>
        <ul className="relative mt-2 h-[10.5rem] overflow-hidden" aria-hidden="true">
          <AnimatePresence initial={false}>
            {log.map(({ id, request, allowed }, i) => (
              <motion.li
                key={id}
                className={`absolute inset-x-0 top-0 flex h-14 items-center gap-3 border-t ${i ? "border-border" : "border-transparent"}`}
                initial={{ opacity: 0, y: -ROW }}
                animate={{ opacity: 1, y: i * ROW }}
                exit={{ opacity: 0, y: 3 * ROW }}
                transition={{ type: "spring", stiffness: 220, damping: 30 }}
              >
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ring-1 ring-foreground/25 ${allowed ? apps[request.app].face : "bg-secondary text-muted-foreground"}`}
                >
                  {allowed ? <Check className="h-4 w-4" strokeWidth={3} /> : <Ban className="h-4 w-4" />}
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className={`block truncate text-[0.95rem] ${allowed ? "" : "line-through opacity-60"}`}>{request.ask}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {apps[request.app].name}
                    {allowed ? "" : ", key is off"}
                  </span>
                </span>
                <span className="chip hidden shrink-0 sm:block">{request.tool}</span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
};
