import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Wordmark } from "@/components/Wordmark";
import { useTheme } from "@/theme/context";
import { createHeroScene, type HeroScene } from "./scene";

/** Full-size canvas behind the hero text. Shows the flat logo when WebGL is not available. */
const HeroCanvas = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<HeroScene | null>(null);
  const still = Boolean(useReducedMotion());
  const { palette } = useTheme();
  const colours = useRef(palette);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    colours.current = palette;
    scene.current?.setColours(palette);
  }, [palette]);

  useEffect(() => {
    if (!canvas.current) return;
    try {
      const created = createHeroScene(canvas.current, colours.current, still);
      scene.current = created;
      return () => {
        created.dispose();
        scene.current = null;
      };
    } catch {
      setFailed(true);
    }
  }, [still]);

  if (failed) return <Wordmark className="absolute left-[19%] top-[14%] w-[62%] text-primary lg:left-[60%] lg:top-[38%] lg:w-[29%]" />;

  return (
    <canvas
      ref={canvas}
      className="absolute inset-0 h-full w-full touch-pan-y"
      role="img"
      aria-label="The name Bijoy in 3D letters, with a bar joining the dots of the i and the j"
    />
  );
};

export default HeroCanvas;
