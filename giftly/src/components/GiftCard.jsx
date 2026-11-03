import { useState, useCallback } from "react";
import { Heart } from "lucide-react";
import StarRating from "./StarRating";

// ─── Badge color map ────────────────────────────────────────────────

const badgeStyles = {
  "Best Seller": "bg-amber/20 text-amber border-amber/30",
  "Top Rated": "bg-emerald/20 text-emerald border-emerald/30",
  "Editor's Pick": "bg-violet-500/20 text-violet-400 border-violet-500/30",
  "Trending": "bg-orange-500/20 text-orange-400 border-orange-500/30",
  "New": "bg-sky-500/20 text-sky-400 border-sky-500/30",
};

// ─── Main component ─────────────────────────────────────────────────

export default function GiftCard({ gift, onWishlistToggle, isWishlisted }) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleImageLoad = useCallback(() => setImgLoaded(true), []);
  const handleImageError = useCallback(() => setImgError(true), []);

  if (!gift) return null;

  // Use the real thumbnail from SerpApi; fall back to null so we show the placeholder
  const imageUrl = gift.thumbnail && !imgError ? gift.thumbnail : null;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all hover:border-primary/40">
      {/* Image */}
      <div className="relative aspect-[3/2] overflow-hidden bg-surface-hover">
        {!imgLoaded && !imgError && (
          <div className="absolute inset-0 animate-pulse bg-surface-hover" />
        )}
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={gift.title}
            loading="lazy"
            onLoad={handleImageLoad}
            onError={(e) => {
              handleImageError();
              e.target.src = "https://placehold.co/400x400/1a0533/d4734e?text=Gift+Idea";
            }}
            className={`h-full w-full object-cover ${
              imgLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-text-muted/15">
            <span className="text-4xl">{gift.emoji || "🎁"}</span>
          </div>
        )}

        {/* Badge chip */}
        {gift.badge && (
          <span
            className={`absolute left-3 top-3 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${
              badgeStyles[gift.badge] || "bg-white/20 text-white border-white/30"
            }`}
          >
            {gift.badge}
          </span>
        )}

        {/* Wishlist heart */}
        <button
          type="button"
          onClick={() => onWishlistToggle?.(gift.id)}
          className="absolute right-3 top-3 rounded-full bg-black/40 p-2 text-text-secondary backdrop-blur-sm transition-all hover:bg-black/60 group-hover:bg-black/50"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart size={18} className={isWishlisted ? "fill-primary text-primary" : ""} />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium uppercase tracking-widest text-text-muted">
          {gift.category}
        </p>
        <h3 className="mt-1.5 text-lg font-bold leading-snug text-text group-hover:text-primary transition-colors">
          {gift.title || 'Gift Idea'}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-text-secondary leading-relaxed flex-1">
          {gift.description}
        </p>

        {/* Rating */}
        <div className="mt-4 flex items-center gap-2">
          <StarRating rating={gift.rating} />
          <span className="text-sm font-semibold text-text-secondary">{gift.rating}</span>
          <span className="text-xs text-text-muted">
            ({(gift.reviewCount?.toLocaleString() ?? 'N/A')} reviews)
          </span>
        </div>

        {/* Price + CTA */}
        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
          {gift.price ? (
            <>
              <span className="text-sm font-bold text-accent">{gift.price}</span>
              {gift.retailer && (
                <span className="ml-2 text-xs text-text-muted">From {gift.retailer}</span>
              )}
            </>
          ) : gift.priceRange ? (
            <span className="text-sm font-bold text-accent">{gift.priceRange}</span>
          ) : (
            <span className="text-sm font-bold text-accent">Price unavailable</span>
          )}
          <a
            href={gift.productLink || gift.affiliateUrl || "#"}
            rel="noopener noreferrer"
            target="_blank"
            className="rounded-lg bg-primary-subtle px-4 py-2 text-sm font-semibold text-primary transition-all hover:bg-primary hover:text-bg"
          >
            Buy Now
          </a>
        </div>
      </div>
    </article>
  );
}
