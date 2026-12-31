import { AnimatePresence, motion } from "framer-motion";
import { Footprints, Shirt, ShoppingBag, type LucideIcon } from "lucide-react";
import { useAutoplay } from "@/components/motion/useAutoplay";

const kinds: Record<string, { icon: LucideIcon; tone: string }> = {
  Shirts: { icon: Shirt, tone: "bg-primary text-primary-foreground" },
  Shoes: { icon: Footprints, tone: "bg-highlight text-highlight-foreground" },
  Bags: { icon: ShoppingBag, tone: "bg-foreground text-background" },
};
const filters = ["All", ...Object.keys(kinds)];
const products = ["Shirts", "Bags", "Shoes", "Shoes", "Shirts", "Bags", "Shirts", "Shoes"].map((kind, id) => ({
  id,
  kind,
}));

/** Products re-flow when a filter is chosen, like the real plugin does without a page reload */
export const FilterDemo = () => {
  const { ref, step, pick } = useAutoplay<HTMLDivElement>(filters.length, 2200);
  const active = filters[step];
  const visible = products.filter(({ kind }) => active === "All" || kind === active);

  return (
    <div ref={ref} className="flex h-72 flex-col gap-5 p-6 sm:p-7">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter the example products">
        {filters.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === step}
            onClick={() => pick(i)}
            className={`relative rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
              i === step ? "text-background" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {i === step && (
              <motion.span
                layoutId="filter-active"
                className="absolute inset-0 rounded-lg bg-foreground"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{name}</span>
          </button>
        ))}
      </div>
      <div className="relative grid grid-cols-4 gap-3" aria-hidden="true">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map(({ id, kind }) => {
            const { icon: Icon, tone } = kinds[kind];
            return (
              <motion.div
                key={id}
                layout
                initial={{ scale: 0, rotate: -12 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 12 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className={`flex h-[4.75rem] items-center justify-center rounded-xl ${tone}`}
              >
                <Icon className="h-7 w-7" strokeWidth={1.75} />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};
