import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { logoColors, logoShapes, toPath } from "@/lib/logo";

type LogoProps = {
  className?: string;
  /** Use the text colour for the whole mark */
  mono?: boolean;
};

export const Logo = ({ className, mono }: LogoProps) => (
  <svg viewBox="0 0 64 64" className={cn("logo-mark overflow-visible", className)} aria-hidden="true">
    {(["stem", "top", "bottom"] as const).map((name) => (
      <path
        key={name}
        className={`logo-${name}`}
        d={toPath(logoShapes[name])}
        fill={mono ? "currentColor" : logoColors[name]}
      />
    ))}
  </svg>
);

/** Large logo that builds itself when it scrolls into view */
export const LogoReveal = ({ className }: { className?: string }) => {
  const from = { stem: { y: 70, x: 0 }, top: { x: 90, y: -30 }, bottom: { x: 90, y: 30 } };
  return (
    <motion.svg
      viewBox="0 0 64 64"
      className={cn("overflow-visible", className)}
      aria-hidden="true"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.5 }}
    >
      {(["stem", "top", "bottom"] as const).map((name, i) => (
        <motion.path
          key={name}
          d={toPath(logoShapes[name])}
          fill={logoColors[name]}
          variants={{ hidden: { ...from[name], opacity: 0 }, show: { x: 0, y: 0, opacity: 1 } }}
          transition={{ type: "spring", stiffness: 130, damping: 14, delay: i * 0.14 }}
        />
      ))}
    </motion.svg>
  );
};
