import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type WideHeadingProps = {
  /** One string per line, so the lines never re-wrap while the letters widen */
  lines: string[];
  as?: "h1" | "h2";
  delay?: number;
  className?: string;
};

/** Heading that rises into place while the letters stretch from narrow to wide (Archivo's width axis) */
export const WideHeading = ({ lines, as = "h2", delay = 0, className }: WideHeadingProps) => {
  const Tag = as === "h1" ? motion.h1 : motion.h2;
  return (
    <Tag
      className={cn("display", className)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.4 }}
    >
      {lines.map((line, i) => (
        <span key={line} className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
          <motion.span
            className="block origin-left whitespace-nowrap"
            variants={{
              hidden: { y: "112%", fontVariationSettings: '"wdth" 66' },
              show: { y: "0%", fontVariationSettings: '"wdth" 118' },
            }}
            transition={{ duration: 1, delay: delay + i * 0.09, ease: [0.16, 1, 0.3, 1] }}
          >
            {line}{" "}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};
