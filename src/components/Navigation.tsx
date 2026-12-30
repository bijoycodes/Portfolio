import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { nav, profile } from "@/data";

/** Id of the section in the middle of the screen */
const useActiveSection = () => {
  const [active, setActive] = useState("");

  useEffect(() => {
    const watcher = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          const { id } = entry.target;
          setActive((current) => (entry.isIntersecting ? id : current === id ? "" : current));
        }),
      { rootMargin: "-45% 0px -54% 0px" },
    );
    nav.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) watcher.observe(section);
    });
    return () => watcher.disconnect();
  }, []);

  return active;
};

export const Navigation = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 28 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        open ? "bg-background" : scrolled ? "bg-background/90 backdrop-blur-md" : ""
      }`}
    >
      <nav className="wrap flex h-16 items-center justify-between" aria-label="Main">
        <a href="#top" className="logo-link flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <Logo className="h-8 w-8" />
          <span className="display-sm text-xl">{profile.shortName}</span>
          <span className="sr-only">, back to top</span>
        </a>

        <div className="hidden items-center gap-1 md:flex">
          {nav.map(({ label, id }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? "true" : undefined}
              className={`relative rounded-lg px-4 py-2 font-medium transition-colors ${
                active === id ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {active === id && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 -z-10 rounded-lg bg-secondary"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              {label}
            </a>
          ))}
        </div>

        <Button variant="primary" className="hidden md:inline-flex" asChild>
          <a href="#contact">Start a project</a>
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </nav>

      <motion.div
        className={`h-0.5 origin-left bg-highlight transition-opacity ${scrolled ? "opacity-100" : "opacity-0"}`}
        style={{ scaleX: progress }}
      />

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            // Not height: Framer Motion resets the scroll position for "auto", which stops the jump to a section
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto bg-background md:hidden"
          >
            <div className="wrap flex flex-col pb-6 pt-2">
              {nav.map(({ label, id }, i) => (
                <motion.a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setOpen(false)}
                  className="display py-3.5 text-4xl"
                  initial={{ x: -24, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.05 + i * 0.05 }}
                >
                  {label}
                </motion.a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
