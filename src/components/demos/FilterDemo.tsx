import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Footprints, Shirt, ShoppingBag, type LucideIcon } from "lucide-react";
import { useAutoplay } from "@/components/motion/useAutoplay";

const kinds: Record<string, { icon: LucideIcon; tone: string }> = {
  Shirts: { icon: Shirt, tone: "bg-primary text-primary-foreground" },
  Shoes: { icon: Footprints, tone: "bg-highlight text-highlight-foreground" },
  Bags: { icon: ShoppingBag, tone: "bg-foreground text-background" },
};
const filters = ["All", ...Object.keys(kinds)];
const TOP = 90;

// Example products
const products = [
  { name: "Linen shirt", kind: "Shirts", price: 24 },
  { name: "Canvas bag", kind: "Bags", price: 39 },
  { name: "Running shoe", kind: "Shoes", price: 68 },
  { name: "Sneaker", kind: "Shoes", price: 54 },
  { name: "Denim shirt", kind: "Shirts", price: 42 },
  { name: "Leather bag", kind: "Bags", price: 89 },
  { name: "Tote bag", kind: "Bags", price: 18 },
  { name: "Check shirt", kind: "Shirts", price: 29 },
  { name: "Trail shoe", kind: "Shoes", price: 76 },
];

type Choice = { kind: string; max: number };
const scenes: Choice[] = [
  { kind: "All", max: TOP },
  { kind: "Shirts", max: TOP },
  { kind: "All", max: 45 },
  { kind: "Shoes", max: TOP },
  { kind: "Shoes", max: 60 },
  { kind: "Bags", max: TOP },
];

const spring = { type: "spring", stiffness: 260, damping: 28 } as const;

/** A small shop. The products left after filtering grow to fill the whole shelf, without a page reload. */
export const FilterDemo = () => {
  const { ref, step, pick } = useAutoplay<HTMLDivElement>(scenes.length, 2300);
  const [own, setOwn] = useState<Choice | null>(null);
  const { kind: active, max } = own ?? scenes[step];
  const choose = (next: Partial<Choice>) => {
    setOwn({ kind: active, max, ...next });
    pick(step); // stops the automatic show
  };

  const visible = products.filter(({ kind, price }) => (active === "All" || kind === active) && price <= max);
  const count = visible.length;
  const columns = count < 3 ? Math.max(count, 1) : count < 5 ? 2 : 3;
  const rest = count % columns; // the first product takes the places that would stay empty

  return (
    <div ref={ref} className="flex h-full min-h-[31rem] flex-col gap-4 p-4 sm:p-6">
      <div className="rounded-2xl bg-background p-3 sm:p-4">
        <div className="flex flex-wrap gap-1" role="group" aria-label="Filter the example products">
          {filters.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === active}
              onClick={() => choose({ kind: name })}
              className={`relative rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                name === active ? "text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {name === active && (
                <motion.span layoutId="filter-active" className="absolute inset-0 rounded-lg bg-foreground" transition={spring} />
              )}
              <span className="relative">{name}</span>
            </button>
          ))}
        </div>
        <label className="mt-3 flex items-center gap-4 px-1 text-sm font-semibold">
          <span className="w-24 shrink-0">Up to ${max}</span>
          <span className="relative flex h-6 flex-1 items-center">
            <span className="absolute inset-x-0 h-1.5 rounded-full bg-secondary" />
            <motion.span
              className="absolute left-0 h-1.5 rounded-full bg-highlight"
              initial={false}
              animate={{ width: `${((max - 15) / (TOP - 15)) * 100}%` }}
              transition={spring}
            />
            <motion.span
              className="absolute h-5 w-5 -translate-x-1/2 rounded-md bg-highlight"
              initial={false}
              animate={{ left: `${((max - 15) / (TOP - 15)) * 100}%` }}
              transition={spring}
            />
            <input
              type="range"
              min={15}
              max={TOP}
              value={max}
              onChange={(event) => choose({ max: Number(event.target.value) })}
              aria-label="Highest price"
              className="absolute inset-x-0 h-6 w-full opacity-0"
            />
          </span>
          <span className="w-20 shrink-0 text-right text-muted-foreground">
            {count} {count === 1 ? "product" : "products"}
          </span>
        </label>
      </div>

      <div
        className="relative grid min-h-0 flex-1 auto-rows-fr gap-3"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        aria-hidden="true"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map(({ name, kind, price }, i) => {
            const { icon: Icon, tone } = kinds[kind];
            return (
              <motion.div
                key={name}
                layout
                style={{ gridColumn: i === 0 && rest ? `span ${columns - rest + 1}` : undefined, borderRadius: 16 }}
                initial={{ scale: 0, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 10 }}
                transition={{ ...spring, delay: i * 0.025 }}
                className={`relative flex min-h-[6.5rem] flex-col justify-between overflow-hidden p-3 sm:p-4 ${tone}`}
              >
                <motion.span layout="position" className="self-end">
                  <Icon className="h-9 w-9 sm:h-11 sm:w-11" strokeWidth={1.4} />
                </motion.span>
                <motion.span layout="position" className="leading-tight">
                  <span className="block truncate text-sm font-semibold">{name}</span>
                  <span className="block text-sm opacity-80">${price}</span>
                </motion.span>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {!count && <p className="self-center text-center font-semibold">No products under ${max}</p>}
      </div>
    </div>
  );
};
