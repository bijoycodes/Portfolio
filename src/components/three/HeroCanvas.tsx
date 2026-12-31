import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Wordmark } from "@/components/Wordmark";
import { useDhakaTime } from "@/hooks/use-dhaka-time";
import { useTheme } from "@/theme/context";
import { createHeroScene, type HeroScene } from "./scene";

/** Full-size canvas behind the hero text: the globe and the name. Shows the flat logo when WebGL is not available. */
const HeroCanvas = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<HeroScene | null>(null);
  const still = Boolean(useReducedMotion());
  const label = useRef<HTMLDivElement>(null);
  const time = useDhakaTime();
  const { palette, mode } = useTheme();
  const colours = useRef({ ...palette, dark: mode === "dark" });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    colours.current = { ...palette, dark: mode === "dark" };
    scene.current?.setColours(colours.current);
  }, [palette, mode]);

  useEffect(() => {
    if (!canvas.current) return;
    try {
      const created = createHeroScene(canvas.current, colours.current, still, (x, y) => {
        if (label.current) label.current.style.transform = `translate(${x}px, ${y}px)`;
      });
      scene.current = created;
      return () => {
        created.dispose();
        scene.current = null;
      };
    } catch {
      setFailed(true);
    }
  }, [still]);

  if (failed) return <Wordmark className="absolute left-[19%] top-[14%] w-[62%] lg:left-[60%] lg:top-[38%] lg:w-[29%]" />;

  return (
    <>
      <canvas
        ref={canvas}
        className="absolute inset-0 h-full w-full touch-pan-y"
        role="img"
        aria-label="The name Bijoy in 3D letters in front of a globe. Lines travel from other countries to Bangladesh."
      />
      {/* Stays at the point on the globe */}
      <div ref={label} className="pointer-events-none absolute left-0 top-0" aria-hidden="true">
        <p className="glass-strong absolute bottom-3 left-3 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold lg:text-sm">
          Dhaka, {time}
        </p>
      </div>
    </>
  );
};

export default HeroCanvas;
