import { motion } from "framer-motion";
import { useAutoplay } from "@/components/motion/useAutoplay";

const pop = {
  hidden: { opacity: 0, y: 14, scale: 0.94 },
  show: { opacity: 1, y: 0, scale: 1 },
};
const spring = { type: "spring", stiffness: 260, damping: 22 } as const;

/** One question travelling from an AI app to the shop and back. Tool name is the plugin's real one. */
export const McpDemo = () => {
  const { ref, step, still } = useAutoplay<HTMLDivElement>(6, 1100);
  const at = (n: number) => (still || step >= n ? "show" : "hidden");

  return (
    <div ref={ref} className="flex h-72 flex-col justify-center gap-3 p-6 sm:p-7">
      <motion.p
        variants={pop}
        initial={false}
        animate={at(0)}
        transition={spring}
        className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-primary px-4 py-2.5 font-medium text-primary-foreground"
      >
        Which orders are still processing?
      </motion.p>
      <motion.div
        variants={pop}
        initial={false}
        animate={at(1)}
        transition={spring}
        className="flex w-full max-w-[19rem] items-center gap-3 self-start"
      >
        <span className="rounded-lg bg-highlight px-3 py-1.5 text-sm font-bold text-highlight-foreground">get_orders</span>
        <span className="relative h-0.5 min-w-4 flex-1 bg-input" aria-hidden="true">
          <motion.span
            className="absolute -top-[5px] h-3 w-3 rounded-sm bg-highlight"
            animate={{ left: ["0%", "88%", "0%"], rotate: [0, 180, 360] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
        <span className="text-sm font-semibold text-muted-foreground">WooCommerce</span>
      </motion.div>
      <motion.div
        variants={pop}
        initial={false}
        animate={at(2)}
        transition={spring}
        className="max-w-[85%] self-start rounded-2xl rounded-bl-md bg-secondary px-4 py-2.5"
      >
        Two orders are processing: a shirt in size M and a pair of shoes.
      </motion.div>
    </div>
  );
};
