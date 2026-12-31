import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { jumpTo } from "@/lib/scroll";

/** A link opens the other page at the top. Back and forward return to where the visitor was. */
export const PageScroll = () => {
  const { pathname, key } = useLocation();
  const type = useNavigationType();
  const places = useRef(new Map<string, number>());
  const shown = useRef(pathname);

  useLayoutEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    jumpTo(type === "POP" ? (places.current.get(key) ?? 0) : 0);
  }, [pathname, key, type]);

  // Also a layout effect: the old page must stop listening before the jump above is reported
  useLayoutEffect(() => {
    const remember = () => places.current.set(key, window.scrollY);
    window.addEventListener("scroll", remember, { passive: true });
    return () => window.removeEventListener("scroll", remember);
  }, [key]);

  return null;
};
