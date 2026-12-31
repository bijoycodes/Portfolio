import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { Magnetic } from "@/components/motion/Magnetic";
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
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", close);
    wide.addEventListener("change", onWide);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", close);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50"
      animate={{ y: hidden && !open ? "-110%" : "0%" }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      onFocusCapture={() => setHidden(false)}
    >
      <div
        className={`relative z-10 transition-colors duration-300 ${scrolled && !open ? "glass-bar" : ""}`}
      >
        <div className="wrap flex h-[4.5rem] items-center justify-between gap-6">
          <a href="#top" className="group/logo" aria-label="Bijoy, back to top" onClick={() => setOpen(false)}>
            <Wordmark className="h-8 w-auto" />
          </a>

          <nav aria-label="Main" className="hidden items-center lg:flex">
            {nav.map(({ label, id }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
                className={`relative whitespace-nowrap px-3 py-3 xl:px-4 font-semibold transition-colors ${
                  active === id ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {active === id && (
                  <motion.span
                    layoutId="nav-bar"
                    className="absolute inset-x-3 top-1 h-[5px] rounded-sm bg-highlight"
                    transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  />
                )}
                {label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:block">
            <Magnetic>
              <Button variant="primary" asChild>
                <a href="#contact">Start a project</a>
              </Button>
            </Magnetic>
          </div>

          <button
            type="button"
            className="-mr-2 flex h-11 w-11 flex-col items-center justify-center gap-[7px] lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            <motion.span className="h-[3px] w-7 rounded-sm bg-highlight" animate={open ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }} />
            <motion.span className="h-[3px] w-7 rounded-sm bg-foreground" animate={open ? { rotate: -45, y: -5 } : { rotate: 0, y: 0 }} />
          </button>
        </div>
        <motion.div
          className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-highlight"
          style={{ scaleX: progress }}
          aria-hidden="true"
        />
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Main"
            className="fixed inset-0 flex h-[100dvh] flex-col justify-center gap-1 bg-background/80 px-6 backdrop-blur-2xl [perspective:900px] lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          >
            {nav.map(({ label, id }, i) => (
              <motion.a
                key={id}
                href={`#${id}`}
                onClick={() => setOpen(false)}
                className="display origin-bottom py-1.5 text-[clamp(2.1rem,min(11vw,7.5svh),4rem)]"
                initial={{ rotateX: -80, opacity: 0 }}
                animate={{ rotateX: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 120, damping: 15, delay: 0.15 + i * 0.06 }}
              >
                {label}
              </motion.a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
