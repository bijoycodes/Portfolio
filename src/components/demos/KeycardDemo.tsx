import { useState } from "react";
import { motion } from "framer-motion";
import { Wordmark } from "@/components/Wordmark";

const apps = [
  { name: "Claude Code", face: "bg-highlight text-highlight-foreground", edge: "bg-[color-mix(in_oklab,var(--gold),black_30%)]" },
  { name: "Cursor", face: "bg-foreground text-background", edge: "bg-[color-mix(in_oklab,var(--foreground),var(--background)_35%)]" },
  { name: "ChatGPT", face: "bg-primary text-primary-foreground", edge: "bg-[color-mix(in_oklab,var(--main),black_35%)]" },
];

const lit = "saturate(1) brightness(1)";
const dimmed = "saturate(0.15) brightness(0.55)";

/** Three keycards in 3D. Click a card to bring it forward, use its switch to turn the key off. */
export const KeycardDemo = () => {
  const [front, setFront] = useState(0);
  const [on, setOn] = useState([true, true, true]);

  return (
    <div className="flex h-[21rem] items-center justify-center overflow-hidden [perspective:1100px] sm:h-[26rem]">
      <motion.div
        className="preserve-3d relative h-36 w-56 sm:h-48 sm:w-[19rem]"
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
              animate={{ z: 90 - place * 85, y: 34 - place * 44, x: -14 + place * 20 }}
              whileHover={{ y: 26 - place * 44 }}
              transition={{ type: "spring", stiffness: 170, damping: 20 }}
              onClick={() => setFront(i)}
            >
              {/* Card thickness */}
              {[-7, -3].map((z) => (
                <motion.div
                  key={z}
                  className={`absolute inset-0 rounded-2xl ${app.edge}`}
                  style={{ z }}
                  animate={{ filter: on[i] ? lit : dimmed }}
                  transition={{ duration: 0.35 }}
                />
              ))}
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
                      setOn((keys) => keys.map((key, k) => (k === i ? !key : key)));
                    }}
                    className={`flex h-7 w-12 rounded-full bg-black/25 p-1 ${on[i] ? "justify-end" : "justify-start"}`}
                  >
                    <motion.span
                      layout
                      className="h-5 w-5 rounded-full bg-white"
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
  );
};
