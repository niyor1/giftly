import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Logo from "./Logo";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "Occasions", path: "/occasions" },
  { label: "Wishlists", path: "/wishlist" },
  { label: "How It Works", path: "/how-it-works" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    }}>
      <nav className="nav-inner" aria-label="Main navigation">
        <Link to="/" aria-label="Giftly home" onClick={() => setOpen(false)}><Logo compact /></Link>
        <button type="button" ref={toggle} className="nav-toggle" aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open} aria-controls="site-links" onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <div id="site-links" className={`site-links ${open ? "is-open" : ""}`}>
          {navLinks.map(({ label, path }) => (
            <NavLink key={path} to={path} end onClick={() => setOpen(false)}>{label}</NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
