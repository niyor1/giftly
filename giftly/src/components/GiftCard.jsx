import { useState } from "react";
import { Heart, ArrowUpRight } from "lucide-react";
import StarRating from "./StarRating";
import Logo from "./Logo";
import { sanitizeUrl } from "../utils/helpers";

export default function GiftCard({ gift, isWishlisted, onWishlistToggle }) {
  const [failedImage, setFailedImage] = useState(null);
  if (!gift) return null;
  const image = gift.thumbnail || gift.imageUrl;
  const link = sanitizeUrl(gift.productLink || gift.affiliateUrl);
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="relative grid aspect-[3/2] place-items-center overflow-hidden bg-input">
        {image && image !== failedImage ? (
          <img src={image} alt={gift.title} loading="lazy" onError={() => setFailedImage(image)} className="h-full w-full object-contain" />
        ) : <Logo symbol alt="" className="w-14" />}
        {gift.badge && <span className="absolute left-3 top-3 rounded-lg bg-surface px-2 py-1 text-sm font-semibold text-primary-hover">{gift.badge}</span>}
        <button type="button" onClick={onWishlistToggle} aria-pressed={isWishlisted}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-3 top-3 grid size-10 place-items-center rounded-full border border-border bg-white text-accent transition-colors hover:bg-accent-subtle">
          <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        {(gift.retailer || gift.category) && <p className="text-sm font-semibold text-text-muted">{[gift.retailer, gift.category].filter(Boolean).join(" · ")}</p>}
        <h3 className="text-xl font-bold leading-snug">{gift.title}</h3>
        {gift.description && <p className="leading-relaxed text-text-secondary">{gift.description}</p>}
        {gift.reason && <p className="leading-relaxed text-text-secondary"><span className="font-semibold text-text">Why it fits: </span>{gift.reason}</p>}
        {gift.rating != null && <div className="flex flex-wrap items-center gap-2 text-sm text-text-muted">
          <StarRating rating={gift.rating} />{gift.rating}{gift.reviewCount != null && ` (${gift.reviewCount.toLocaleString()} reviews)`}
        </div>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <strong className="text-lg">{gift.price || gift.priceRange || "Price unavailable"}</strong>
          {link !== "#" && <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-primary-subtle px-3 py-2 font-semibold text-primary-hover hover:underline">
            View gift <ArrowUpRight size={15} />
          </a>}
        </div>
      </div>
    </article>
  );
}
