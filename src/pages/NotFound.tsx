import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { WideHeading } from "@/components/motion/WideHeading";
import { logoColors, logoShapes, toPath } from "@/lib/logo";

const NotFound = () => (
  <main className="wrap flex min-h-svh flex-col items-start justify-center py-20">
    {/* The logo with its lower bracket fallen off */}
    <svg viewBox="0 0 64 76" className="h-40 w-40 overflow-visible" aria-hidden="true">
      <path d={toPath(logoShapes.stem)} fill={logoColors.stem} className="caret" />
      <path d={toPath(logoShapes.top)} fill={logoColors.top} />
      <motion.path
        d={toPath(logoShapes.bottom)}
        fill={logoColors.bottom}
        initial={{ x: 0, y: 0, rotate: 0 }}
        animate={{ x: 26, y: 12, rotate: 58 }}
        transition={{ type: "spring", stiffness: 70, damping: 9, delay: 0.7 }}
      />
    </svg>
    <WideHeading as="h1" lines={["This page", "doesn't exist"]} className="mt-10 text-[clamp(2.4rem,7vw,5rem)]" />
    <p className="mt-5 text-lg text-muted-foreground">The link may be old, or the address has a typo.</p>
    <Button variant="primary" size="lg" className="mt-8" asChild>
      <Link to="/">Go to the home page</Link>
    </Button>
  </main>
);

export default NotFound;
