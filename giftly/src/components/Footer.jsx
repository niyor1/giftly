import { Link } from "react-router-dom";
import { Heart, Mail, MessageCircle, Camera, Link2 } from "lucide-react";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "Occasions", path: "/occasions" },
  { label: "Wishlists", path: "/wishlist" },
  { label: "How It Works", path: "/how-it-works" },
];

const socialLinks = [
  { icon: MessageCircle, href: "#", label: "Twitter / X" },
  { icon: Camera, href: "#", label: "Instagram" },
  { icon: Link2, href: "#", label: "GitHub" },
  { icon: Mail, href: "#", label: "Email" },
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 text-lg font-bold">
              <span className="text-xl">🎁</span>
              <span className="text-primary">Giftly</span>
            </Link>
            <p className="mt-3 text-sm text-text-secondary leading-relaxed">
              Personalized gift ideas for anyone, any occasion. No AI buzzwords — just thoughtful suggestions that feel like they came from a friend.
            </p>
          </div>

          {/* Nav */}
          <div>
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
              Navigate
            </h3>
            <ul className="space-y-2.5">
              {navLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-sm text-text-secondary hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social */}
          <div>
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
              Follow Us
            </h3>
            <ul className="flex gap-4">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <li key={label}>
                  <a
                    href={href}
                    aria-label={label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-text-muted hover:text-primary transition-colors"
                  >
                    <Icon size={20} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Affiliate */}
          <div>
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
              Disclosure
            </h3>
            <p className="text-xs text-text-muted leading-relaxed">
              Giftly earns commissions from affiliate links on this site. This helps us keep the
              service free. Prices and availability are subject to change.
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-text-muted md:flex-row">
          <p>© {new Date().getFullYear()} Giftly. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Made with <Heart size={14} className="text-primary" fill="currentColor" /> for gift-givers everywhere
          </p>
        </div>
      </div>
    </footer>
  );
}
