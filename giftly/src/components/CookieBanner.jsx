import { useState, useEffect } from "react";
import { X } from "lucide-react";

const STORAGE_KEY = "giftly_cookie_dismissed";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      // Small delay so the banner doesn't flash on first load
      const id = setTimeout(() => setVisible(true), 500);
      return () => clearTimeout(id);
    }
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, "true");
    setVisible(false);
  };

  return (
    <aside aria-label="Storage and affiliate disclosure" className="disclosure">
      <p>Wishlists stay on this device. Recent searches and gifts stay in this tab. Giftly may earn a commission from purchases through our links at no extra cost to you.</p>
      <button type="button" onClick={dismiss} aria-label="Dismiss disclosure"><X size={18} /></button>
    </aside>
  );
}
