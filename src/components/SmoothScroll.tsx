import { useEffect } from "react";
import Lenis from "lenis";
import { useMedia } from "@/hooks/use-media";
import { smooth } from "@/lib/scroll";

const glide = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

/** The open menu holds the page still, and long text in the contact form scrolls by itself */
const scrollsAlone = (node: HTMLElement) =>
  document.body.style.overflow === "hidden" ||
  (node instanceof HTMLTextAreaElement && node.scrollHeight > node.clientHeight);

/**
 * Soft scrolling with the mouse wheel, and links that glide to their section.
 * Touch screens keep their own scrolling. Off when the visitor asks for less motion.
 */
export const SmoothScroll = () => {
  const still = useMedia("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    if (still) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.1, prevent: scrollsAlone });
    smooth.lenis = lenis;

    const follow = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      const section = link && document.getElementById(link.hash.slice(1));
      if (!section) return;

      event.preventDefault();
      if (window.location.hash !== link.hash) window.history.pushState(window.history.state, "", link.hash);
      // The next Tab press goes on from the section, as with a normal link
      if (!section.hasAttribute("tabindex")) section.tabIndex = -1;
      section.focus({ preventScroll: true });
      lenis.scrollTo(section, { duration: 1.3, easing: glide });
    };

    document.addEventListener("click", follow);
    return () => {
      document.removeEventListener("click", follow);
      smooth.lenis = null;
      lenis.destroy();
    };
  }, [still]);

  return null;
};
