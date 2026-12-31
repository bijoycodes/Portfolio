import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FlipHeading } from "@/components/motion/FlipHeading";
import { Button } from "@/components/ui/button";
import { bar, box, letters } from "@/lib/wordmark";

const NotFound = () => (
  <main className="wrap flex min-h-svh flex-col items-start justify-center py-20">
    {/* The logo with its bar sliding off */}
    <svg viewBox={box.join(" ")} className="w-64 overflow-visible sm:w-80" aria-hidden="true">
      {letters.map(({ char, d }) => (
        <path key={char} d={d} fill="currentColor" />
      ))}
      <motion.rect
        x={bar.x}
        y={bar.y}
        width={bar.width}
        height={bar.height}
        rx={bar.radius}
        fill="var(--gold)"
        initial={{ x: 0, y: 0, rotate: 0 }}
        animate={{ x: 96, y: 14, rotate: 24 }}
        transition={{ type: "spring", stiffness: 60, damping: 8, delay: 0.7 }}
      />
    </svg>
    <FlipHeading as="h1" lines={["This page", "doesn't exist"]} className="mt-14 text-[clamp(2.2rem,7vw,5rem)]" />
    <p className="mt-5 text-lg text-muted-foreground">The link may be old, or the address has a typo.</p>
    <Button variant="primary" size="lg" className="mt-8" asChild>
      <Link to="/">Go to the home page</Link>
    </Button>
  </main>
);

export default NotFound;
