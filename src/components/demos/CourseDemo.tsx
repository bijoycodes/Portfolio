import { motion } from "framer-motion";
import { useAutoplay } from "@/components/motion/useAutoplay";

// Example fields of a course
const fields = [
  { label: "Level", value: "Beginner" },
  { label: "Length", value: "6 weeks" },
  { label: "Language", value: "English" },
];

/** Fields filled in in the course builder fly over to the public course page */
export const CourseDemo = () => {
  const { ref, step, still } = useAutoplay<HTMLDivElement>(fields.length + 2, 1000);
  const sent = (i: number) => still || step > i;

  return (
    <div ref={ref} className="grid h-64 grid-cols-2 gap-3 p-3 sm:gap-4 sm:p-5" aria-hidden="true">
      <div className="flex flex-col gap-2.5 rounded-2xl bg-background p-3 sm:p-4">
        <p className="text-sm font-semibold">Course builder</p>
        {fields.map(({ label }, i) => (
          <div key={label} className="relative flex flex-1 items-center rounded-lg bg-secondary px-3 text-sm text-muted-foreground">
            {label}
            <motion.span
              className="absolute inset-y-0 right-0 w-1.5 rounded-r-lg bg-highlight"
              initial={false}
              animate={{ scaleY: sent(i) ? 1 : 0 }}
            />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2.5 rounded-2xl bg-background p-3 sm:p-4">
        <p className="text-sm font-semibold">Course page</p>
        {fields.map(({ label, value }, i) => (
          <div key={label} className="relative flex-1 rounded-lg bg-secondary">
            <motion.div
              className={`absolute inset-0 flex items-center rounded-lg px-3 text-sm font-semibold ${i % 2 ? "bg-highlight text-highlight-foreground" : "bg-primary text-primary-foreground"}`}
              initial={false}
              animate={sent(i) ? { x: 0, opacity: 1, rotateY: 0 } : { x: "-105%", opacity: 0, rotateY: -60 }}
              transition={{ type: "spring", stiffness: 120, damping: 16 }}
            >
              {value}
            </motion.div>
          </div>
        ))}
      </div>
    </div>
  );
};
