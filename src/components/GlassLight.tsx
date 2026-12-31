import { useEffect } from "react";

/** Moves the light on the glass panel under the mouse. The look itself is `.glass` in index.css. */
export const GlassLight = () => {
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
      const panel = event.target.closest<HTMLElement>(".glass");
      if (!panel) return;
      const { left, top } = panel.getBoundingClientRect();
      panel.style.setProperty("--light-x", `${event.clientX - left}px`);
      panel.style.setProperty("--light-y", `${event.clientY - top}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return null;
};
