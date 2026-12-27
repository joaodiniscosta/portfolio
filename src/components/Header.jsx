import { useEffect, useRef, useState } from "react";
import { useLamp } from "../lib/lamp.js";

const SECTIONS = [
  ["experience", "Experience"],
  ["projects", "Projects"],
  ["credentials", "Credentials"],
  ["about", "About"],
  ["contact", "Contact"],
];

export default function Header({ onToggleLamp }) {
  const lamp = useLamp();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const menuButton = useRef(null);

  useEffect(() => {
    const check = () => setSolid(window.scrollY > window.innerHeight * 0.6);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    document.documentElement.classList.add("menu-open");
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButton.current.focus();
    };
    const wide = window.matchMedia("(min-width: 860px)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.documentElement.classList.remove("menu-open");
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <header className={`header${solid || open ? " is-solid" : ""}${open ? " is-open" : ""}`}>
      <a className="header-name" href="#top" onClick={() => setOpen(false)}>
        JDC<span className="sr"> — back to top</span>
      </a>
      <nav id="menu" className="nav" aria-label="Sections">
        {SECTIONS.map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <button type="button" className="lamp" aria-pressed={lamp} onClick={onToggleLamp}>
        <span className="lamp-bulb" aria-hidden="true" />
        UV lamp
      </button>
      <button
        ref={menuButton}
        type="button"
        className="menu-button"
        aria-expanded={open}
        aria-controls="menu"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
      </button>
    </header>
  );
}
