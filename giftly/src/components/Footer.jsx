import { Link } from "react-router-dom";
import Logo from "./Logo";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "Occasions", path: "/occasions" },
  { label: "Wishlists", path: "/wishlist" },
  { label: "How It Works", path: "/how-it-works" },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <Link to="/" aria-label="Giftly home"><Logo dark /></Link>
          <p className="mt-3 text-sm">Less searching. More gifting.</p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
          {navLinks.map(({ path, label }) => <Link key={path} to={path}>{label}</Link>)}
        </nav>
      </div>
      <div className="footer-note">
        <p>Giftly earns a commission from some affiliate links. Prices and availability may change.</p>
        <p>© {new Date().getFullYear()} Giftly</p>
      </div>
    </footer>
  );
}
