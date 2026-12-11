import { useState } from "react";

const brand = `${import.meta.env.BASE_URL}brand/`;

// Choose the artwork for the surface on which the logo appears.
export default function Logo({ dark = false, compact = false, symbol = false, alt = "Giftly", className = "" }) {
  const [fallback, setFallback] = useState(false);
  if (symbol) {
    return <img src={brand + "giftly-symbol.svg"} alt={alt} width="32" height="32" className={className} />;
  }

  if (fallback) {
    return <span className={`brand-logo ${dark ? "rounded-md bg-surface" : ""} ${className}`}><img src={brand + "giftly-logo.png"} alt={alt} /></span>;
  }

  return (
    <picture className={`brand-logo ${compact ? "brand-logo-compact" : ""} ${className}`}>
      {compact && <source media="(max-width: 480px)" type="image/svg+xml" srcSet={brand + "giftly-symbol.svg"} />}
      <source type="image/svg+xml" srcSet={brand + (dark ? "giftly-logo-dark.svg" : "giftly-logo.svg")} />
      <img src={brand + "giftly-logo.png"} alt={alt} onError={() => setFallback(true)} />
    </picture>
  );
}
