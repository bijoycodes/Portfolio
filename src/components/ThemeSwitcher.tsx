import { useEffect, useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Check, Moon, Palette, Sun, X } from "lucide-react";
import { useTheme } from "@/theme/context";
import { useMedia } from "@/hooks/use-media";
import { palettes } from "@/theme/palettes";

/** Middle of the pressed button. Works for the keyboard too, where the click has no position. */
const originOf = (event: MouseEvent) => {
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
};

/** Floating control: light or dark mode, and the colour of the whole site. On phones it lies in the header, where it covers nothing. */
export const ThemeSwitcher = () => {
  const { palette, mode, setPalette, setMode } = useTheme();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const dark = mode === "dark";
  const roomy = useMedia("(min-width: 1024px)");
  const phone = useMedia("(max-width: 639px)");
  const [away, setAway] = useState(false);
  const { scrollY } = useScroll();

  // On tablets it would cover the text, so it leaves while reading down
  useMotionValueEvent(scrollY, "change", (y) => {
    const before = scrollY.getPrevious() ?? 0;
    if (Math.abs(y - before) > 4) setAway(y > before && y > 200);
  });

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={box} className="print:hidden pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3 [perspective:900px] max-sm:bottom-auto max-sm:right-[5.1rem] max-sm:top-[1.125rem] max-sm:flex-col-reverse lg:right-3">
      <AnimatePresence>
        {open && (
          <motion.div
            id="theme-panel"
            role="group"
            aria-label="Colour theme"
            data-lenis-prevent
            className="pointer-events-auto max-h-[calc(100dvh-6rem)] w-[17.5rem] overflow-y-auto origin-bottom-right max-sm:-mr-[4.1rem] max-sm:origin-top-right glass glass-strong rounded-2xl p-3"
            initial={{ rotateX: -50, scale: 0.7, opacity: 0 }}
            animate={{ rotateX: 0, scale: 1, opacity: 1 }}
            exit={{ rotateX: -30, scale: 0.8, opacity: 0, transition: { duration: 0.18 } }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
          >
            <p className="px-1 pb-2 font-semibold">Choose a colour theme</p>
            <div className="grid grid-cols-2 gap-2">
              {palettes.map((item) => {
                const chosen = item.id === palette.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={chosen}
                    onClick={(event) => setPalette(item.id, originOf(event))}
                    className={`group rounded-xl border-2 p-1.5 text-left transition-colors ${chosen ? "border-foreground" : "border-transparent hover:border-input"}`}
                  >
                    <span className="relative flex h-10 overflow-hidden rounded-lg" aria-hidden="true">
                      <span className="flex-1" style={{ background: item.ink }} />
                      <span
                        className="flex-1 transition-[flex-grow] duration-300 group-hover:flex-[2.2]"
                        style={{ background: item.main }}
                      />
                      <span className="flex-1" style={{ background: item.gold }} />
                      {chosen && <Check className="absolute left-1.5 top-2.5 h-5 w-5 text-white" strokeWidth={3} />}
                    </span>
                    <span className="mt-1.5 block text-sm font-medium leading-tight">{item.name}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className={`pointer-events-auto flex items-center gap-1 rounded-2xl p-1 lg:flex-col ${phone ? "" : "glass"}`}
        initial={{ y: phone ? -90 : 130 }}
        animate={{ y: away && !open && !roomy && !phone ? 130 : 0 }}
        transition={{ type: "spring", stiffness: 160, damping: 20 }}
        onFocusCapture={() => setAway(false)}
      >
        <button
          type="button"
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          onClick={(event) => setMode(dark ? "light" : "dark", originOf(event))}
          className="grid h-11 w-11 place-items-center overflow-hidden rounded-xl transition-colors hover:bg-secondary"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={mode}
              initial={{ y: 26, rotate: -70 }}
              animate={{ y: 0, rotate: 0 }}
              exit={{ y: -26, rotate: 70 }}
              transition={{ duration: 0.18 }}
            >
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </motion.span>
          </AnimatePresence>
        </button>
        <button
          ref={toggle}
          type="button"
          aria-label={open ? "Close colour themes" : "Change colour theme"}
          aria-expanded={open}
          aria-controls="theme-panel"
          onClick={() => setOpen(!open)}
          className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground transition-transform duration-200 active:scale-95"
        >
          {open ? <X className="h-5 w-5" /> : <Palette className="h-5 w-5" />}
        </button>
      </motion.div>
    </div>
  );
};
