import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronLeft, Footprints, Plus, Shirt, ShoppingBag } from "lucide-react";
import { FlipHeading } from "@/components/motion/FlipHeading";
import { Solid } from "@/components/motion/Solid";
import { useAutoplay } from "@/components/motion/useAutoplay";
import { Room } from "@/components/Stage";
import { appPoints } from "@/data";

const items = [
  { name: "Linen shirt", price: "$24", icon: Shirt, tone: "bg-primary text-primary-foreground" },
  { name: "Running shoe", price: "$68", icon: Footprints, tone: "bg-highlight text-highlight-foreground" },
  { name: "Canvas bag", price: "$39", icon: ShoppingBag, tone: "bg-foreground text-background" },
];
const slide = { type: "spring", stiffness: 170, damping: 24 } as const;

/** Example app: a list, one product, and the product in the cart. Sizes are in cqw, so it scales with the phone. */
const Screen = ({ step }: { step: number }) => {
  const item = items[Math.floor(step / 4) % items.length];
  const phase = step % 4; // 0 list, 1 press, 2 product, 3 in the cart
  
  return (
    <div className="relative h-full overflow-hidden bg-background text-[6cqw]">
      <motion.div
        className="absolute inset-0 flex flex-col gap-[4cqw] px-[6cqw] pb-[8cqw] pt-[17cqw]"
        initial={false}
        animate={{ x: phase > 1 ? "-35%" : "0%", opacity: phase > 1 ? 0.3 : 1 }}
        transition={slide}
      >
        <p className="display-sm text-[10cqw]">Shop</p>
        {items.map(({ name, price, icon: ItemIcon, tone }) => (
          <motion.div
            key={name}
            className="flex flex-1 items-center gap-[5cqw] rounded-[6cqw] bg-secondary p-[4cqw]"
            initial={false}
            animate={{ scale: phase === 1 && name === item.name ? 0.93 : 1 }}
          >
            <span className={`grid aspect-square h-full max-h-[26cqw] place-items-center rounded-[4cqw] ${tone}`}>
              <ItemIcon className="h-1/2 w-1/2" strokeWidth={1.6} />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-semibold">{name}</span>
              <span className="text-muted-foreground">{price}</span>
            </span>
          </motion.div>
        ))}
      </motion.div>

      <AnimatePresence initial={false}>
        {phase > 1 && (
          <motion.div
            key={item.name}
            className="absolute inset-0 flex flex-col bg-background"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={slide}
          >
            <div className={`relative grid flex-1 place-items-center ${item.tone}`}>
              <ChevronLeft className="absolute left-[4cqw] top-[16cqw] h-[10cqw] w-[10cqw]" />
            </div>
            <div className="p-[6cqw] pb-[11cqw]">
              <p className="display-sm text-[9cqw] leading-tight">{item.name}</p>
              <p className="mt-[1cqw] text-muted-foreground">{item.price}</p>
              <motion.div
                className={`mt-[5cqw] flex items-center justify-center gap-[2cqw] rounded-[5cqw] py-[5cqw] font-semibold ${
                  phase === 3 ? "bg-highlight text-highlight-foreground" : "bg-primary text-primary-foreground"
                }`}
                initial={false}
                animate={{ scale: phase === 3 ? [0.9, 1.05, 1] : 1 }}
              >
                {phase === 3 ? <Check className="h-[7cqw] w-[7cqw]" /> : <Plus className="h-[7cqw] w-[7cqw]" />}
                {phase === 3 ? "In your cart" : "Add to cart"}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/** The product as a thick 3D shape that comes out of the screen and turns */
const Product = ({ step, side }: { step: number; side: 1 | -1 }) => {
  const { name, icon: Icon, tone } = items[Math.floor(step / 4) % items.length];
  return (
    <AnimatePresence>
      {step % 4 > 1 && (
        <motion.div
          key={name}
          className={`preserve-3d pointer-events-none absolute left-[22%] top-[22%] aspect-square w-[56%] !bg-transparent ${tone}`}
          // Moved sideways against the angle of the phone, so it stays in the middle of the screen
          initial={{ z: 0, x: 0, scale: 0.3, rotateY: -160 }}
          animate={{ z: 50, x: side * -22, scale: 1, rotateY: (step % 4 === 3 ? 24 : -24) - side * 24 }}
          exit={{ z: 0, x: 0, scale: 0 }}
          transition={{ type: "spring", stiffness: 60, damping: 12 }}
        >
          <Solid depth={14} gap={1} slice={<Icon className="h-full w-full brightness-75" strokeWidth={2} />} />
          <Icon className="relative h-full w-full" strokeWidth={2} />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const Phone = ({ system, step, side }: { system: "iPhone" | "Android"; step: number; side: 1 | -1 }) => (
  <div className="w-[42%] max-w-[14rem] [perspective:1200px]">
    <motion.div
      className="preserve-3d"
      initial={{ rotateY: side * 75, rotateX: 20, y: 80 }}
      whileInView={{ rotateY: side * 24, rotateX: 6, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ type: "spring", stiffness: 45, damping: 13 }}
    >
      <motion.div
        animate={{ y: [0, side * 10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        className={`preserve-3d relative aspect-[1/2.06] border-[5px] border-[var(--ink)] bg-[var(--ink)] [container-type:inline-size] ${
          system === "iPhone" ? "rounded-[13%/6.5%]" : "rounded-[8%/4%]"
        }`}
      >
        <span className="preserve-3d absolute -inset-[5px] rounded-[inherit]" aria-hidden="true">
          <Solid depth={24} gap={2} slice={<span className="slab-edge block h-full w-full rounded-[inherit]" />} />
        </span>
        <div className={`relative h-full overflow-hidden ${system === "iPhone" ? "rounded-[11%/5.4%]" : "rounded-[6%/3%]"}`}>
          <Screen step={step} />
        </div>
        <span
          className={`absolute left-1/2 top-[4.5cqw] -translate-x-1/2 rounded-full bg-[var(--ink)] ${
            system === "iPhone" ? "h-[8cqw] w-[30cqw]" : "h-[7cqw] w-[7cqw]"
          }`}
        />
        <Product step={step} side={side} />
      </motion.div>
    </motion.div>
    <p className="mt-7 text-center font-semibold text-highlight-foreground">{system}</p>
  </div>
);

export const Apps = () => {
  const { ref, step } = useAutoplay<HTMLDivElement>(items.length * 4, 1150);

  return (
    <section id="apps" className="overflow-x-clip py-16 lg:py-24">
      <div className="wrap grid grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-16">
        <div>
          <FlipHeading lines={["Mobile apps", "too"]} className="text-[clamp(2.3rem,5.4vw,4.75rem)]" />
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-muted-foreground lg:text-xl lg:leading-relaxed">
            I also build apps with React Native. One codebase becomes an app for iPhone and an app for Android, so you
            don't pay for the same work twice.
          </p>
          <ul className="mt-8 max-w-[34rem] divide-y divide-border">
            {appPoints.map(({ title, text }) => (
              <li key={title} className="flex gap-4 py-5">
                <span className="mt-2.5 h-2 w-7 shrink-0 rounded-[3px] bg-highlight" aria-hidden="true" />
                <div>
                  <h3 className="display-sm text-xl">{title}</h3>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <Room tone="gold" className="rounded-[1.75rem] px-4 pb-8 pt-12 sm:pt-16">
          <span className="absolute inset-x-[12%] bottom-16 -z-10 h-10 rounded-[50%] bg-black/45 blur-xl" aria-hidden="true" />
          <div
            ref={ref}
            role="img"
            aria-label="Example: the same shop app running on an iPhone and on an Android phone at the same time"
            className="flex justify-center gap-[9%]"
          >
            <Phone system="iPhone" step={step} side={1} />
            <Phone system="Android" step={step} side={-1} />
          </div>
        </Room>
      </div>
    </section>
  );
};
