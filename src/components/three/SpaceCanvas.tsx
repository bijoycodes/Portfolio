import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useTheme } from "@/theme/context";
import { createSpace, type Space } from "./space";

/** Fixed behind the whole page. Without WebGL the plain page colour stays. */
const SpaceCanvas = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const space = useRef<Space | null>(null);
  const still = Boolean(useReducedMotion());
  const { palette, mode } = useTheme();
  const colours = useRef({ ...palette, dark: mode === "dark" });

  useEffect(() => {
    colours.current = { ...palette, dark: mode === "dark" };
    space.current?.setColours(colours.current);
  }, [palette, mode]);

  useEffect(() => {
    if (!canvas.current) return;
    try {
      const created = createSpace(canvas.current, colours.current, still);
      space.current = created;
      return () => {
        created.dispose();
        space.current = null;
      };
    } catch {
      // Nothing to draw with
    }
  }, [still]);

  return <canvas ref={canvas} className="pointer-events-none fixed inset-0 -z-10 h-full w-full" aria-hidden="true" />;
};

export default SpaceCanvas;
