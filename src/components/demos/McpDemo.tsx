import { motion } from "framer-motion";
import { Typed } from "@/components/motion/Typed";
import { useAutoplay } from "@/components/motion/useAutoplay";

// Example answers. Tool names and arguments are the real ones of the plugin.
const talks = [
  {
    label: "Orders",
    ask: "Which orders are still processing?",
    tool: "get_orders",
    input: '{ "status": "processing", "limit": 3 }',
    rows: [
      ["#1042", "Linen shirt, size M", "$24"],
      ["#1045", "Running shoe", "$68"],
      ["#1047", "Canvas bag", "$39"],
    ],
    answer: "Three orders are processing. Together they are worth $131.",
  },
  {
    label: "Stock",
    ask: "Which shoes are out of stock?",
    tool: "get_products",
    input: '{ "search": "shoe", "stock_status": "outofstock" }',
    rows: [
      ["Shoe", "Trail shoe", "0 left"],
      ["Shoe", "Rain shoe", "0 left"],
      ["Shoe", "Kids shoe", "0 left"],
    ],
    answer: "Three shoes are out of stock: Trail, Rain and Kids.",
  },
];
const PHASES = 6;
const spring = { type: "spring", stiffness: 240, damping: 22 } as const;

/** A question travels from the AI app through the plugin to the shop, and comes back as an answer */
export const McpDemo = () => {
  const { ref, step, pick, still } = useAutoplay<HTMLDivElement>(talks.length * PHASES, 1500);
  const talk = talks[Math.floor(step / PHASES)];
  const phase = still ? PHASES : step % PHASES;

  return (
    <div ref={ref} className="flex h-full min-h-[31rem] flex-col gap-3 p-3 sm:p-5">
      <p className="max-w-[88%] self-end rounded-2xl rounded-br-md bg-primary px-4 py-3 font-medium text-primary-foreground sm:text-lg">
        <Typed key={talk.ask} text={talk.ask} />
      </p>

      <div className="rounded-2xl bg-background p-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">AI app</span>
          <span className="relative h-0.5 flex-1 bg-input" aria-hidden="true">
            <span className="absolute inset-y-0 left-0 right-6">
              <motion.span
                className="absolute -top-[5px] h-3 w-6 rounded-[3px] bg-highlight"
                animate={still ? {} : { left: ["0%", "100%", "0%"] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              />
            </span>
          </span>
          <span className="rounded-lg bg-highlight px-3 py-1.5 text-sm font-bold text-highlight-foreground">{talk.tool}</span>
          <span className="relative h-0.5 flex-1 bg-input" aria-hidden="true">
            <span className="absolute inset-y-0 left-0 right-6">
              <motion.span
                className="absolute -top-[5px] h-3 w-6 rounded-[3px] bg-primary"
                animate={still ? {} : { left: ["0%", "100%", "0%"] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
              />
            </span>
          </span>
          <span className="text-sm font-semibold">Shop</span>
        </div>
        <p className="mt-3 break-words text-sm text-muted-foreground">
          <Typed key={talk.input} text={talk.input} run={phase >= 1} speed={20} />
        </p>
      </div>

      <div className="flex min-h-[9.5rem] flex-1 flex-col gap-2">
        {talk.rows.map(([first, name, last], i) => (
          <div key={i} className="relative flex min-h-11 flex-1 items-center overflow-hidden rounded-xl bg-background px-4">
            {/* Waiting for the shop */}
            <motion.span
              className="absolute inset-x-4 flex items-center gap-4"
              initial={false}
              animate={{ opacity: phase >= 2 ? 0 : [0.45, 1, 0.45] }}
              transition={phase >= 2 ? { duration: 0.2, delay: i * 0.14 } : { duration: 1.2, repeat: Infinity, delay: i * 0.15 }}
              aria-hidden="true"
            >
              <span className="h-3 w-10 rounded bg-secondary" />
              <span className="h-3 rounded bg-secondary" style={{ width: `${48 - i * 9}%` }} />
              <span className="ml-auto h-3 w-9 rounded bg-secondary" />
            </motion.span>
            <motion.span
              className="relative flex w-full items-center gap-4"
              initial={false}
              animate={phase >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ ...spring, delay: phase >= 2 ? i * 0.14 : 0 }}
            >
              <span className="w-12 shrink-0 text-sm font-semibold text-brand">{first}</span>
              <span className="min-w-0 flex-1 truncate">{name}</span>
              <span className="text-sm font-semibold">{last}</span>
            </motion.span>
          </div>
        ))}
      </div>

      <div className="relative max-w-[92%] self-start rounded-2xl rounded-bl-md bg-secondary px-4 py-3 text-secondary-foreground sm:text-lg">
        {phase < 3 && (
          <span className="absolute left-4 top-5 flex gap-1.5" aria-hidden="true">
            {[0, 1, 2].map((dot) => (
              <motion.span
                key={dot}
                className="h-2.5 w-2.5 rounded-[3px] bg-highlight"
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 0.8, repeat: Infinity, delay: dot * 0.14 }}
              />
            ))}
          </span>
        )}
        <Typed key={talk.answer} text={talk.answer} run={phase >= 3} />
      </div>

      <div className="flex gap-2" role="group" aria-label="Choose an example question">
        {talks.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={talks[i] === talk}
            onClick={() => pick(i * PHASES + PHASES - 1)}
            className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
              talks[i] === talk ? "bg-foreground text-background" : "bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};
