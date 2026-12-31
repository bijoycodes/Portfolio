import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowLeftRight, ShieldCheck, UserRound } from "lucide-react";

const sides = [
  { role: "Administrator", note: "Sees every setting", icon: ShieldCheck, face: "bg-primary text-primary-foreground", turn: 0 },
  { role: "Customer", note: "Sees only the shop", icon: UserRound, face: "bg-highlight text-highlight-foreground", turn: 180 },
];

/** A 3D card with one account on each side. The button turns it over. */
export const SwitcherDemo = () => {
  const [turns, setTurns] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.8 });
  const asCustomer = turns % 2 === 1;

  // Turn once by itself so people see that it can
  useEffect(() => {
    if (!seen) return;
    const timer = window.setTimeout(() => setTurns((t) => (t === 0 ? 1 : t)), 900);
    return () => window.clearTimeout(timer);
  }, [seen]);

  return (
    <div ref={ref} className="flex h-72 flex-col items-center justify-center gap-6 p-6">
      <div className="[perspective:900px]">
        <motion.div
          className="preserve-3d relative h-32 w-64"
          animate={{ rotateY: turns * 180 }}
          transition={{ type: "spring", stiffness: 90, damping: 14 }}
        >
          {sides.map(({ role, note, icon: Icon, face, turn }) => (
            <div
              key={role}
              aria-hidden={asCustomer !== (turn === 180)}
              className={`backface-hidden absolute inset-0 flex items-center gap-4 rounded-2xl px-6 ${face}`}
              style={{ transform: `rotateY(${turn}deg)` }}
            >
              <Icon className="h-10 w-10 shrink-0" strokeWidth={1.6} />
              <div>
                <p className="display-sm text-xl">{role}</p>
                <p className="text-sm font-medium opacity-85">{note}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
      <button
        type="button"
        onClick={() => setTurns((t) => t + 1)}
        className="inline-flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm font-semibold transition-colors hover:bg-input active:scale-[0.97]"
      >
        <ArrowLeftRight className="h-4 w-4" />
        {asCustomer ? "Switch back to Administrator" : "Switch to Customer"}
      </button>
    </div>
  );
};
