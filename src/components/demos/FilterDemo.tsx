import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Footprints, Shirt, ShoppingBag, type LucideIcon } from "lucide-react";
import { Marker } from "@/components/motion/Marker";
import { useAutoplay } from "@/components/motion/useAutoplay";

const kinds: Record<string, LucideIcon> = { Shirts: Shirt, Shoes: Footprints, Bags: ShoppingBag };
const tones = [
  "bg-primary text-primary-foreground",
  "bg-highlight text-highlight-foreground",
  "bg-foreground text-background",
];
const filters = ["All", ...Object.keys(kinds)];
const TOP = 90;

// Example products
const products = [
  { name: "Linen shirt", kind: "Shirts", price: 24, tone: 0 },
  { name: "Canvas bag", kind: "Bags", price: 39, tone: 2 },
  { name: "Running shoe", kind: "Shoes", price: 68, tone: 1 },
  { name: "Sneaker", kind: "Shoes", price: 54, tone: 2 },
  { name: "Denim shirt", kind: "Shirts", price: 42, tone: 1 },
  { name: "Leather bag", kind: "Bags", price: 89, tone: 0 },
  { name: "Tote bag", kind: "Bags", price: 18, tone: 1 },
  { name: "Check shirt", kind: "Shirts", price: 29, tone: 2 },
  { name: "Trail shoe", kind: "Shoes", price: 76, tone: 0 },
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

/** Exact place of every tile on the shelf, in percent. The first one takes the places that would stay empty. */
const placeTiles = (count: number) => {
  const columns = count < 3 ? Math.max(count, 1) : count < 5 ? 2 : 3;
  const extra = (columns - (count % columns)) % columns;
  const rows = Math.ceil(count / columns);
  return Array.from({ length: count }, (_, i) => {
    const slot = i ? i + extra : 0;
    return {
      left: `${((slot % columns) / columns) * 100}%`,
      top: `${(Math.floor(slot / columns) / rows) * 100}%`,
      width: `${((i ? 1 : 1 + extra) / columns) * 100}%`,
      height: `${100 / rows}%`,
    };
  });
};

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

  // The shelf waits until the slider pauses, so tiles don't start and stop while it is dragged
  const [shelfMax, setShelfMax] = useState(max);
  useEffect(() => {
    const timer = window.setTimeout(() => setShelfMax(max), 140);
    return () => window.clearTimeout(timer);
  }, [max]);

  const inFilter = (limit: number) => products.filter(({ kind, price }) => (active === "All" || kind === active) && price <= limit);
  const visible = inFilter(shelfMax);
  const found = inFilter(max).length;
  const count = visible.length;
  const places = placeTiles(count);

  return (
    <div ref={ref} className="flex h-full min-h-[31rem] flex-col gap-4 p-3 sm:p-5">
      <div className="rounded-2xl bg-background p-3 sm:p-4">
        <div className="relative flex flex-wrap gap-1" role="group" aria-label="Filter the example products">
          <Marker index={filters.indexOf(active)} className="rounded-lg bg-foreground" />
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
              {name}
            </button>
          ))}
        </div>
        <label className="mt-3 flex items-center gap-3 sm:gap-4 px-1 text-sm font-semibold">
          <span className="w-[4.4rem] shrink-0 sm:w-20">Up to ${max}</span>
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
            {found} {found === 1 ? "product" : "products"}
          </span>
        </label>
      </div>

      {/* Half of the gap is around every tile, so the shelf is that much wider */}
      <div className="relative -m-1.5 min-h-[20rem] flex-1" data-shelf aria-hidden="true">
        <AnimatePresence initial={false}>
          {visible.map(({ name, kind, price, tone }, i) => {
            const Icon = kinds[kind];
            return (
              // A tile never travels over others: it turns over in its place, like on a departures board.
              // The key holds the place too, so a product that keeps its place stays still.
              <motion.div
                key={name + Object.values(places[i]).join()}
                className="absolute p-1.5"
                style={{ ...places[i], transformPerspective: 1800 }}
                initial={{ rotateX: -90 }}
                animate={{ rotateX: 0 }}
                exit={{ rotateX: 90, transition: { duration: 0.13, ease: "easeIn" } }}
                transition={{ duration: 0.4, delay: 0.13 + i * 0.015, ease: [0.2, 0.8, 0.3, 1] }}
              >
                <div className={`flex h-full flex-col justify-between overflow-hidden rounded-2xl p-2.5 sm:p-4 ${tones[tone]}`}>
                  <Icon className="h-7 w-7 shrink-0 self-end sm:h-10 sm:w-10" strokeWidth={1.5} />
                  <span className="leading-tight">
                    <span className="block text-xs font-semibold sm:text-sm">{name}</span>
                    <span className="mt-0.5 block text-xs opacity-80 sm:text-sm">${price}</span>
                  </span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {!count && <p className="grid h-full place-items-center font-semibold">No products under ${shelfMax}</p>}
      </div>
    </div>
  );
};
