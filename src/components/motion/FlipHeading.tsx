import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type FlipHeadingProps = {
  /** One string per line, so the lines never re-wrap while the letters move */
  lines: string[];
  as?: "h1" | "h2";
  delay?: number;
  className?: string;
};

/** Heading whose letters swing up in 3D one after another, like a split-flap board */
export const FlipHeading = ({ lines, as = "h2", delay = 0, className }: FlipHeadingProps) => {
  const Tag = as === "h1" ? motion.h1 : motion.h2;
  let index = 0;
  return (
    <Tag className={cn("display", className)} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.4 }}>
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((line) => (
        <span key={line} aria-hidden="true" className="block whitespace-nowrap [perspective:700px]">
          {[...line].map((char, i) => (
            <motion.span
              key={i}
              className="inline-block origin-bottom whitespace-pre"
              variants={{
                hidden: { rotateX: -100, y: "0.35em", opacity: 0 },
                show: { rotateX: 0, y: "0em", opacity: 1 },
              }}
              transition={{ type: "spring", stiffness: 150, damping: 15, delay: delay + index++ * 0.022 }}
            >
              {char}
            </motion.span>
          ))}
        </span>
      ))}
    </Tag>
  );
};
