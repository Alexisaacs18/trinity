import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { nav, readings, site } from "../content.js";
import { Stars } from "./Stars.jsx";

export function Shell() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const readingsOpen = location.pathname.startsWith("/readings");

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (!menuRef.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <Stars />
      <div className="page">
        <a className="skip" href="#content">
          Skip to content
        </a>
        <nav className="nav" aria-label="Pages">
          <NavLink className="nav-title" to="/">
            {site.name}
          </NavLink>
          <div className="nav-links">
            <NavLink
              className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
              to="/about-astrology"
            >
              {nav.about}
            </NavLink>
            <NavLink
              className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
              to="/meet-trinity"
            >
              {nav.meet}
            </NavLink>
            <div className="nav-drop" ref={menuRef}>
              <button
                type="button"
                className={`nav-button${open || readingsOpen ? " is-active" : ""}`}
                aria-expanded={open}
                aria-controls="reading-menu"
                onClick={() => setOpen((value) => !value)}
              >
                {nav.readings}
              </button>
              {open ? (
                <div className="nav-menu" id="reading-menu">
                  {readings.map((reading) => (
                    <NavLink
                      key={reading.slug}
                      className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
                      to={`/readings/${reading.slug}`}
                    >
                      {reading.name}
                    </NavLink>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </nav>
        <main id="content">
          <Outlet />
        </main>
      </div>
    </>
  );
}
