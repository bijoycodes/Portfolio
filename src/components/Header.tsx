import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/Wordmark";
import { nav } from "@/data";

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

export const Header = () => {
  const active = useActiveSection();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState("");
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });

  // Slides away while reading down, comes back on the way up
  useMotionValueEvent(scrollY, "change", (y) => {
    const before = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    if (Math.abs(y - before) > 4) setHidden(y > before && y > 500);
  });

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
    <motion.header
      className="pointer-events-none fixed inset-x-0 top-0 z-50"
      animate={{ y: hidden && !open ? "-110%" : "0%" }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      onFocusCapture={() => setHidden(false)}
    >
      <div className="wrap relative z-10 pt-3">
        <div
          className={`glass glass-bar pointer-events-auto mx-auto flex h-16 items-center justify-between gap-4 rounded-[1.25rem] pl-5 pr-2.5 transition-[max-width] duration-700 ease-out ${
            scrolled && !open ? "max-w-[54rem]" : "max-w-[78rem]"
          }`}
        >
          <a href="#top" className="group/logo" aria-label="Bijoy, back to top" onClick={() => setOpen(false)}>
            <Wordmark className="h-7 w-auto" />
          </a>

          <nav aria-label="Main" className="hidden items-center lg:flex" onPointerLeave={() => setHovered("")}>
            {nav
              .filter(({ inBar }) => inBar)
              .map(({ label, id }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={active === id ? "true" : undefined}
                  onPointerEnter={() => setHovered(id)}
                  onClick={() => setOpen(false)}
                  className={`relative whitespace-nowrap px-4 py-2.5 font-semibold transition-colors ${
                    active === id ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {hovered === id && (
                    <motion.span
                      layoutId="nav-hover"
                      className="absolute inset-0 -z-10 rounded-xl bg-secondary"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  {active === id && (
                    <motion.span
                      layoutId="nav-bar"
                      className="absolute inset-x-4 bottom-1 h-[4px] rounded-[2px] bg-highlight"
                      transition={{ type: "spring", stiffness: 380, damping: 28 }}
                    />
                  )}
                  {label}
                </a>
              ))}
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

          {/* How far down the page. Grows from the middle, so it does not look like a line under the logo. */}
          <span
            className={`absolute inset-x-5 -bottom-px h-[2px] overflow-hidden rounded-full bg-foreground/20 transition-opacity duration-500 ${scrolled ? "" : "opacity-0"}`}
            aria-hidden="true"
          >
            <motion.span className="block h-full bg-highlight" style={{ scaleX: progress }} />
          </span>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="site-menu"
            aria-label="All sections"
            className="pointer-events-auto fixed inset-0 h-[100dvh] overflow-y-auto bg-background/85 backdrop-blur-2xl"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="wrap grid min-h-full content-center gap-x-10 pb-8 pt-24 [perspective:900px] lg:grid-flow-col lg:grid-cols-2 lg:grid-rows-[repeat(4,auto)] lg:gap-y-4">
              {nav.map(({ label, id }, i) => (
                <motion.a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setOpen(false)}
                  className="display group w-fit origin-bottom py-1.5 text-[clamp(1.9rem,min(10vw,6.6svh),4rem)]"
                  initial={{ rotateX: -80, opacity: 0 }}
                  animate={{ rotateX: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 120, damping: 15, delay: 0.15 + i * 0.05 }}
                >
                  {label}
                  <span className="block h-1.5 origin-left scale-x-0 rounded-[3px] bg-highlight transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100" />
                </motion.a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
