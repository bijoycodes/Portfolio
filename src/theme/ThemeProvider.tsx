import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ThemeContext, type Origin } from "./context";
import { applyTheme, palettes, STORAGE_KEY, type Mode } from "./palettes";

type State = { id: string; mode: Mode };

const load = (): State => {
  const system: Mode = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return {
      id: palettes.some((p) => p.id === saved?.id) ? saved.id : palettes[0].id,
      mode: saved?.mode === "light" || saved?.mode === "dark" ? saved.mode : system,
    };
  } catch {
    return { id: palettes[0].id, mode: system };
  }
};

type ViewTransitionDocument = Document & { startViewTransition?: (update: () => void) => { ready: Promise<void> } };

/** New colours spread over the page in a circle, from the button that was pressed */
const spread = (update: () => void, origin?: Origin) => {
  const doc = document as ViewTransitionDocument;
  if (!doc.startViewTransition || !origin || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update();
    return;
  }
  const { x, y } = origin;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  doc
    .startViewTransition(() => flushSync(update))
    .ready.then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
      ),
    )
    // A second click cancels the running transition. The colours are already set by then.
    .catch(() => undefined);
};

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState(load);
  const palette = palettes.find((p) => p.id === state.id) ?? palettes[0];

  useLayoutEffect(() => {
    applyTheme(palette, state.mode);
  }, [palette, state.mode]);

  const change = useCallback((next: Partial<State>, origin?: Origin) => {
    spread(
      () =>
        setState((current) => {
          const merged = { ...current, ...next };
          try {
            const chosen = palettes.find((p) => p.id === merged.id) ?? palettes[0];
            // The colours are saved too, so index.html can show them before React starts
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...merged, vars: applyTheme(chosen, merged.mode) }));
          } catch {
            // Private windows can block storage. The theme still works for this visit.
          }
          return merged;
        }),
      origin,
    );
  }, []);

  const value = useMemo(
    () => ({
      palette,
      mode: state.mode,
      setPalette: (id: string, origin?: Origin) => change({ id }, origin),
      setMode: (mode: Mode, origin?: Origin) => change({ mode }, origin),
    }),
    [palette, state.mode, change],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
