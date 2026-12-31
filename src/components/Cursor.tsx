import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

type Look = { kind: "free" | "link" | "text" | "label"; label?: string };

const sizes = { free: [30, 9], link: [54, 54], text: [4, 30], label: [92, 36] } as const;

const lookAt = (target: EventTarget | null): Look => {
  if (!(target instanceof Element)) return { kind: "free" };
  // The closest match wins, so a button inside a labelled area still reads as a button
  const hit = target.closest("input:not([type=range]), textarea, a, button, [role=switch], summary, [data-cursor]");
  if (!hit) return { kind: "free" };
  if (hit.matches("input, textarea")) return { kind: "text" };
  const label = hit.getAttribute("data-cursor");
  return label ? { kind: "label", label } : { kind: "link" };
};

/**
 * The gold bar of the logo as a mouse cursor. It leans into the movement, opens into a ring
 * on links, turns into a text caret in fields and shows a word where one helps.
 * Only for a mouse, and only when the visitor has not asked for less motion.
 */
export const Cursor = () => {
  const still = useReducedMotion();
  const [on, setOn] = useState(false);
  const [look, setLook] = useState<Look>({ kind: "free" });
  const bar = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const kind = useRef<Look["kind"]>("free");
  kind.current = look.kind;

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setOn(query.matches && !still);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [still]);

  useEffect(() => {
    if (!on) return;
    const root = document.documentElement;
    let frame = 0;
    let shown = false;
    let pressed = 1;
    let angle = 0;
    let stretch = 1;
    let press = 1;
    let last = performance.now();
    const mouse = { x: 0, y: 0 };
    const place = { x: 0, y: 0 };

    const show = (value: boolean) => {
      shown = value;
      root.classList.toggle("has-cursor", value);
      [bar, dot].forEach((ref) => ref.current && (ref.current.style.opacity = value ? "1" : "0"));
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return show(false);
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      if (!shown) {
        Object.assign(place, mouse);
        show(true);
      }
      const next = lookAt(event.target);
      setLook((now) => (now.kind === next.kind && now.label === next.label ? now : next));
    };
    const leave = () => show(false);
    const down = () => (pressed = 0.72);
    const up = () => (pressed = 1);

    const tick = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      const follow = 1 - Math.exp(-delta * (kind.current === "text" ? 40 : 17));
      const dx = (mouse.x - place.x) * follow;
      const dy = (mouse.y - place.y) * follow;
      place.x += dx;
      place.y += dy;
      const speed = Math.hypot(dx, dy) / Math.max(delta, 0.001);
      const free = kind.current === "free";
      // Lean along the movement, by the shortest way round (a bar looks the same after half a turn)
      let goal = free && speed > 60 ? Math.atan2(dy, dx) : 0;
      goal = angle + ((((goal - angle) % Math.PI) + Math.PI * 1.5) % Math.PI) - Math.PI / 2;
      angle += (goal - angle) * (1 - Math.exp(-delta * 14));
      if (!free) angle *= 1 - follow;
      stretch += ((free ? 1 + Math.min(speed / 1600, 1.1) : 1) - stretch) * 0.25;
      press += (pressed - press) * (1 - Math.exp(-delta * 24));
      if (bar.current)
        bar.current.style.transform = `translate3d(${place.x}px, ${place.y}px, 0) rotate(${angle}rad) scale(${stretch * press}, ${press})`;
      if (dot.current) dot.current.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    root.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => {
      cancelAnimationFrame(frame);
      root.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      root.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
    };
  }, [on]);

  if (!on) return null;
  const [width, height] = sizes[look.kind];

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[200]">
      <div ref={bar} className="absolute left-0 top-0 opacity-0 will-change-transform">
        <div
          className="flex -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden whitespace-nowrap text-sm font-bold text-highlight-foreground shadow-[0_0_0_1px_color-mix(in_oklab,var(--ink)_25%,transparent)] transition-all duration-300 ease-[cubic-bezier(0.3,1.5,0.5,1)]"
          style={{
            width,
            height,
            borderRadius: look.kind === "link" ? 27 : look.kind === "label" ? 12 : 3,
            background: look.kind === "link" ? "color-mix(in oklab, var(--gold) 22%, transparent)" : "var(--gold)",
            border: look.kind === "link" ? "3px solid var(--gold)" : "0px solid var(--gold)",
          }}
        >
          {look.label}
        </div>
      </div>
      {/* Exact pointer position */}
      <div ref={dot} className="absolute left-0 top-0 opacity-0">
        <div
          className="h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground transition-transform duration-200"
          style={{ scale: look.kind === "link" || look.kind === "free" ? 1 : 0 }}
        />
      </div>
    </div>
  );
};
