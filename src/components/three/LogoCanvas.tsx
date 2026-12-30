import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Logo } from "@/components/Logo";
import { createLogoScene } from "./scene";

/** Full-size canvas behind the hero text. Shows the flat logo when WebGL is not available. */
const LogoCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const still = Boolean(useReducedMotion());
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;
    try {
      return createLogoScene(canvasRef.current, { still });
    } catch {
      setFailed(true);
    }
  }, [still]);

  if (failed) {
    return (
      <div className="absolute inset-x-0 top-24 flex justify-center lg:inset-y-0 lg:left-1/2 lg:items-center">
        <Logo className="h-44 w-44 lg:h-80 lg:w-80" />
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full touch-pan-y"
      role="img"
      aria-label="The Bijoy logo in 3D: a letter B made of a text cursor and two code brackets"
    />
  );
};

export default LogoCanvas;
