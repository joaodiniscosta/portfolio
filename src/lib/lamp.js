import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { flushSync } from "react-dom";

const KEY = "uv-lamp";
export const LampContext = createContext(false);
export const useLamp = () => useContext(LampContext);

export const calm = () => !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function initial() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved === "on";
  } catch (e) {
    /* storage can be blocked */
  }
  return false;
}

/** The page's two states: printed paper by day, fluorescent inks under the lamp. */
export function useLampState() {
  const [on, setOn] = useState(initial);

  useEffect(() => {
    document.documentElement.dataset.lamp = on ? "on" : "off";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = on ? "#140a3a" : "#e5ece8";
    try {
      localStorage.setItem(KEY, on ? "on" : "off");
    } catch (e) {
      /* not essential */
    }
  }, [on]);

  const toggle = useCallback((event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const apply = () =>
      flushSync(() =>
        setOn((v) => {
          document.documentElement.dataset.lamp = v ? "off" : "on";
          return !v;
        }),
      );
    if (!document.startViewTransition || calm()) return apply();
    const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const change = document.startViewTransition(apply);
    change.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
          { duration: 700, easing: "cubic-bezier(.6,0,.2,1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
    return undefined;
  }, []);

  return [on, toggle];
}
