import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeftRight, ShieldCheck, Store, UserRound, type LucideIcon } from "lucide-react";
import { useAutoplay } from "@/components/motion/useAutoplay";

type User = { role: string; icon: LucideIcon; face: string; title: string; menu: string[]; bars?: number[]; rows?: [string, string][] };

// Example accounts, and what each of them sees
const users: User[] = [
  {
    role: "Administrator",
    icon: ShieldCheck,
    face: "bg-primary text-primary-foreground",
    title: "Dashboard",
    menu: ["Posts", "Products", "Orders", "Plugins", "Users", "Settings"],
    bars: [38, 62, 48, 80, 58, 94, 72],
  },
  {
    role: "Shop manager",
    icon: Store,
    face: "bg-foreground text-background",
    title: "Orders",
    menu: ["Products", "Orders", "Coupons"],
    rows: [["#1042", "Processing"], ["#1045", "Processing"], ["#1046", "Completed"], ["#1047", "On hold"]],
  },
  {
    role: "Customer",
    icon: UserRound,
    face: "bg-highlight text-highlight-foreground",
    title: "My account",
    menu: ["Orders", "Addresses"],
    rows: [["#1042", "On its way"], ["#0988", "Delivered"], ["#0951", "Delivered"]],
  },
];

/** The same site through the eyes of three users. The page turns over at every switch. */
export const SwitcherDemo = () => {
  const { ref, step, pick } = useAutoplay<HTMLDivElement>(users.length, 2800);
  const user = users[step];
  const { icon: Face } = user;

  return (
    <div ref={ref} className="flex h-full min-h-[31rem] flex-col gap-4 p-3 sm:p-5">
      <div className="grid grid-cols-3 gap-2 sm:gap-3" role="group" aria-label="Switch to an example user">
        {users.map(({ role, icon: Icon, face }, i) => (
          <button
            key={role}
            type="button"
            aria-pressed={i === step}
            onClick={() => pick(i)}
            className="relative flex flex-col items-center gap-2 rounded-2xl bg-background px-1 py-4 text-[0.8rem] font-semibold sm:text-sm transition-transform active:scale-[0.97]"
          >
            {i === step && (
              <motion.span
                layoutId="switched-user"
                className="absolute inset-0 rounded-2xl border-[3px] border-highlight"
                transition={{ type: "spring", stiffness: 300, damping: 26 }}
              />
            )}
            <motion.span
              className={`grid h-11 w-11 place-items-center rounded-xl ${face}`}
              animate={{ rotateY: i === step ? 360 : 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <Icon className="h-6 w-6" strokeWidth={1.7} />
            </motion.span>
            {role}
          </button>
        ))}
      </div>

      <div className="relative flex-1 [perspective:1300px]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={user.role}
            className="backface-hidden flex h-full min-h-[21rem] flex-col overflow-hidden rounded-2xl bg-background"
            initial={{ rotateY: -110, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: 110, opacity: 0 }}
            transition={{ type: "spring", stiffness: 80, damping: 16 }}
          >
            <div className={`flex min-h-12 items-center gap-2.5 px-4 text-sm font-semibold ${user.face}`}>
              <Face className="h-4 w-4 shrink-0" />
              <span className="truncate">{user.role}</span>
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => pick(0)}
                  className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-md bg-black/20 px-2.5 py-1.5"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  Switch back
                </button>
              )}
            </div>
            <div className="flex flex-1">
              <ul className="w-[36%] space-y-1 border-r border-border p-1.5 sm:p-3" aria-hidden="true">
                {user.menu.map((item, i) => (
                  <motion.li
                    key={item}
                    className={`truncate rounded-md px-2 py-1.5 text-[0.8rem] sm:px-2.5 sm:text-sm ${item === user.title ? "bg-secondary font-semibold" : "text-muted-foreground"}`}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + i * 0.05 }}
                  >
                    {item}
                  </motion.li>
                ))}
              </ul>
              <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-5" aria-hidden="true">
                <p className="display-sm text-xl">{user.title}</p>
                {user.bars && (
                  <div className="mt-4 flex flex-1 items-end gap-2">
                    {user.bars.map((height, i) => (
                      <motion.span
                        key={i}
                        className={`flex-1 origin-bottom rounded-md ${i % 2 ? "bg-highlight" : "bg-primary"}`}
                        style={{ height: `${height}%` }}
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ type: "spring", stiffness: 120, damping: 14, delay: 0.25 + i * 0.05 }}
                      />
                    ))}
                  </div>
                )}
                {user.rows && (
                  <ul className="mt-3 flex flex-1 flex-col gap-2">
                    {user.rows.map(([id, state], i) => (
                      <motion.li
                        key={id}
                        className="flex min-h-10 flex-1 items-center justify-between gap-2 rounded-lg bg-secondary px-3 text-sm"
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ type: "spring", stiffness: 160, damping: 18, delay: 0.25 + i * 0.07 }}
                      >
                        <span className="font-semibold">{id}</span>
                        <span className="truncate text-muted-foreground">{state}</span>
                      </motion.li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
