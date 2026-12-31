import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Marker } from "@/components/motion/Marker";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/Wordmark";
import { nav } from "@/data";

const ease = [0.16, 1, 0.3, 1] as const;

/** Id of the section in the middle of the screen */
const useActiveSection = () => {
  const [active, setActive] = useState("");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, target }) => {
          if (isIntersecting) setActive(target.id);
        }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ["top", ...nav.map(({ id }) => id)].forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);
  return active;
};

const inBar = nav.filter((item) => item.inBar);

export const Header = () => {
  const active = useActiveSection();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(-1);
  const current = inBar.findIndex(({ id }) => id === active);
  const marked = hovered >= 0 ? hovered : current;

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <motion.div
        className="wrap relative z-10 pt-3 short:pt-1.5"
        initial={{ y: -90 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, delay: 0.75, ease }}
      >
        <div className="glass glass-bar pointer-events-auto flex h-16 items-center short:h-[3.25rem] justify-between gap-4 rounded-[1.25rem] pl-5 pr-2.5">
          <a href="#top" className="group/logo" aria-label="Bijoy, back to top" onClick={() => setOpen(false)}>
            <Wordmark className="h-7 w-auto" />
          </a>

          <nav aria-label="Main" className="relative hidden items-center lg:flex" onPointerLeave={() => setHovered(-1)}>
            {inBar.map(({ label, id }, i) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
                onPointerEnter={() => setHovered(i)}
                onClick={() => setOpen(false)}
                className={`whitespace-nowrap px-4 py-3 font-semibold transition-colors duration-300 ${
                  marked === i ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {label}
              </a>
            ))}
            {/* One bar for everything: it follows the mouse, then goes back to the section on screen */}
            <Marker
              of="a"
              index={marked}
              className={`transition-opacity duration-300 after:absolute after:inset-x-4 after:bottom-1.5 after:h-[4px] after:rounded-[2px] after:bg-highlight ${
                marked < 0 ? "opacity-0" : "opacity-100"
              }`}
            />
          </nav>

          <div className="flex items-center gap-2">
            <Button variant="primary" className="hidden h-11 rounded-xl px-5 text-base sm:inline-flex" asChild>
              <a href="#contact" onClick={() => setOpen(false)}>
                Start a project
              </a>
            </Button>
            <button
              type="button"
              className="flex h-11 w-11 flex-col items-center justify-center gap-[7px] rounded-xl bg-secondary/70 transition-colors hover:bg-secondary"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen(!open)}
            >
              <motion.span className="h-[3px] w-5 rounded-sm bg-highlight" animate={open ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }} />
              <motion.span className="h-[3px] w-5 rounded-sm bg-foreground" animate={open ? { rotate: -45, y: -5 } : { rotate: 0, y: 0 }} />
            </button>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="site-menu"
            aria-label="All sections"
            className="pointer-events-auto fixed inset-0 h-[100dvh] overflow-y-auto bg-background/85 backdrop-blur-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="wrap grid min-h-full content-center gap-x-10 pb-8 pt-24 split:grid-flow-col split:grid-cols-2 split:grid-rows-[repeat(4,auto)] lg:gap-y-4">
              {nav.map(({ label, id }, i) => (
                <motion.a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setOpen(false)}
                  className="display group w-fit py-1.5 text-[clamp(1.9rem,min(10vw,6.6svh),4rem)]"
                  initial={{ y: 28, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.05 + i * 0.035, ease }}
                >
                  {label}
                  <span className="block h-1.5 origin-left scale-x-0 rounded-[3px] bg-highlight transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100" />
                </motion.a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
