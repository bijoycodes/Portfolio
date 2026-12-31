import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useAutoplay } from "@/components/motion/useAutoplay";

const Page = ({ dark }: { dark: boolean }) => (
  <div className={`flex h-full gap-4 p-4 sm:p-5 ${dark ? "bg-[var(--ink)]" : "bg-[var(--paper)]"}`}>
    <div className="flex flex-1 flex-col gap-2.5">
      <span className={`h-5 w-3/4 rounded-md ${dark ? "bg-[var(--paper)]" : "bg-[var(--ink)]"}`} />
      {["w-full", "w-11/12", "w-4/5"].map((width) => (
        <span key={width} className={`h-2.5 rounded-sm ${width} ${dark ? "bg-white/30" : "bg-black/20"}`} />
      ))}
      <span className="mt-auto h-9 w-28 rounded-lg bg-main" />
    </div>
    <span className={`w-2/5 rounded-xl ${dark ? "bg-main" : "bg-highlight"}`} />
  </div>
);

/** A small page that changes from light to dark in a circle, from its own button */
export const DarkDemo = () => {
  const { ref, step, pick } = useAutoplay<HTMLDivElement>(2, 2200);
  const dark = step === 1;

  return (
    <div ref={ref} className="h-64 p-3 sm:p-5">
      <div className="relative h-full overflow-hidden rounded-2xl">
        <div className="absolute inset-0" aria-hidden="true">
          <Page dark={false} />
        </div>
        <motion.div
          className="absolute inset-0"
          initial={false}
          animate={{ clipPath: dark ? "circle(150% at 88% 84%)" : "circle(0% at 88% 84%)" }}
          transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
          aria-hidden="true"
        >
          <Page dark />
        </motion.div>
        <button
          type="button"
          onClick={() => pick(dark ? 0 : 1)}
          aria-label={dark ? "Show the example page in light mode" : "Show the example page in dark mode"}
          className="absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-xl bg-white text-black shadow-lg transition-transform active:scale-90"
        >
          <motion.span key={step} initial={{ rotate: -120, scale: 0.4 }} animate={{ rotate: 0, scale: 1 }}>
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </motion.span>
        </button>
      </div>
    </div>
  );
};
