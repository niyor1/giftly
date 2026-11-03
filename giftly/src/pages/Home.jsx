import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Search, Gift, X as XIcon } from "lucide-react";
import GiftCard from "../components/GiftCard";
import useWishlist from "../hooks/useWishlist";
import StarRating from "../components/StarRating";
import { customerReviews } from "../data/mockData";
import { useAiLoading } from "../context/AiLoadingContext";

// ─── Data ──────────────────────────────────────────────────────────

const recipientPresets = [
  { label: "Mum", emoji: "👩" },
  { label: "Dad", emoji: "👨" },
  { label: "Partner", emoji: "💑" },
  { label: "Best Friend", emoji: "🤝" },
  { label: "Boss", emoji: "💼" },
  { label: "Teacher", emoji: "🍎" },
  { label: "Child", emoji: "🧒" },
  { label: "Grandparent", emoji: "👴" },
];

const occasionTags = [
  { label: "Birthday", emoji: "🎂" },
  { label: "Christmas", emoji: "🎄" },
  { label: "Wedding", emoji: "💒" },
  { label: "Anniversary", emoji: "💍" },
  { label: "Valentine's Day", emoji: "❤️" },
  { label: "Mother's Day", emoji: "🌸" },
  { label: "Father's Day", emoji: "👔" },
  { label: "Graduation", emoji: "🎓" },
  { label: "Housewarming", emoji: "🏡" },
  { label: "Sympathy", emoji: "🕊️" },
];

const surprisePrompts = [
  "My sister, 28, loves yoga and sustainable living, budget £60",
  "A colleague retiring after 40 years in engineering",
  "My best friend who collects vintage cameras",
  "My niece turning 7 — she's obsessed with dinosaurs right now",
  "Someone who has everything and doesn't need anything practical",
  "My partner who just got into cooking Italian food",
  "A teacher who works at a primary school",
  "My grandad who loves gardening and the outdoors",
];

// ─── Sub-components ────────────────────────────────────────────────

function SearchBar({ onSearch }) {
  const [query, setQuery] = useState("");
  const [budget, setBudget] = useState(100);
  const maxChars = 280;
  const { aiLoading } = useAiLoading();

  const handleClear = useCallback(() => {
    setQuery("");
    setBudget(100);
  }, []);

  const appendPreset = useCallback(
    (text) => {
      setQuery((prev) => {
        if (!prev) return text;
        const trimmed = prev.replace(/,\s*$/, "");
        if (trimmed.includes(text)) return prev;
        return `${trimmed}, ${text}`;
      });
    },
    []
  );

  const handleSurpriseMe = useCallback(() => {
    const random = surprisePrompts[Math.floor(Math.random() * surprisePrompts.length)];
    setQuery(random);
  }, []);

  const charPercent = (query.length / maxChars) * 100;
  const charColor =
    charPercent > 90 ? "bg-red-500" : charPercent > 70 ? "bg-yellow-500" : "bg-primary";

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* Search input — solid surface, no glass */}
      <div className="relative rounded-2xl border border-border bg-surface transition-shadow hover:shadow-lg focus-within:border-primary/40">
        <Search
          className="absolute left-5 top-1/2 -translate-y-1/2 text-text-muted"
          size={22}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value.slice(0, maxChars))}
          placeholder="e.g. My dad, 60, loves fishing, budget £50"
          className="w-full rounded-2xl border-0 bg-transparent py-4 sm:py-5 pl-12 pr-10 sm:pl-14 sm:pr-12 text-base sm:text-lg text-text placeholder-text-muted outline-none"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-5 top-1/2 -translate-y-1/2 rounded-full p-1 text-text-muted hover:text-text transition-colors"
            aria-label="Clear search"
          >
            <XIcon size={16} />
          </button>
        )}
      </div>

      {/* Character counter */}
      <div className="mt-1.5 flex items-center gap-2 px-1">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-border">
          <div
            className={`h-full rounded-full transition-all duration-200 ${charColor}`}
            style={{ width: `${charPercent}%` }}
          />
        </div>
        <span className="text-xs text-text-muted tabular-nums">{query.length}/{maxChars}</span>
      </div>

      {/* Budget slider */}
      <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
        <label htmlFor="budget" className="text-sm font-medium text-text-muted whitespace-nowrap sm:w-16">
          Budget:
        </label>
        <div className="flex-1 w-full flex items-center gap-3">
          <input
            id="budget"
            type="range"
            min={0}
            max={500}
            step={5}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            aria-label="Maximum budget in pounds"
            className="w-full accent-primary cursor-pointer"
          />
          <span className="text-sm font-semibold text-accent tabular-nums whitespace-nowrap sm:w-20 sm:text-right">
            £{budget}
          </span>
        </div>
      </div>

      {/* Find Gifts button */}
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          onClick={() => onSearch?.(query, budget)}
          disabled={!query.trim() || aiLoading}
          className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-primary px-8 py-3.5 text-base sm:text-lg font-bold text-bg shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover hover:shadow-primary-hover/30 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Gift size={20} />
          Find Gifts
        </button>
        <button
          onClick={handleSurpriseMe}
          className="flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-border px-5 py-3.5 text-sm font-medium text-text-muted transition-all hover:border-primary/40 hover:text-primary hover:bg-primary-subtle"
        >
          <Sparkles size={16} />
          Surprise me
        </button>
      </div>

      {/* Recipient presets */}
      <div className="mt-8">
        <p className="mb-3 text-center text-xs font-semibold text-text-muted uppercase tracking-widest">
          Who are you buying for?
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {recipientPresets.map((preset) => (
            <button
              key={preset.label}
              onClick={() => appendPreset(`${preset.emoji} ${preset.label}`)}
              className="rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary transition-all hover:border-primary/40 hover:bg-primary-subtle hover:text-primary"
            >
              {preset.emoji} {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Occasion tags */}
      <div className="mt-6">
        <p className="mb-3 text-center text-xs font-semibold text-text-muted uppercase tracking-widest">
          What's the occasion?
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {occasionTags.map((tag) => (
            <button
              key={tag.label}
              onClick={() => appendPreset(`${tag.emoji} ${tag.label}`)}
              className="rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-text-secondary transition-all hover:border-primary/40 hover:bg-primary-subtle hover:text-primary"
            >
              {tag.emoji} {tag.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Popular Gifts section (live SerpApi results) ──────────────────

function SkeletonCard() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="aspect-[3/2] animate-pulse bg-surface-hover" />
      <div className="flex flex-1 flex-col p-5">
        <div className="mt-1.5 h-4 w-1/3 animate-pulse rounded bg-border" />
        <div className="mt-2 h-5 w-full animate-pulse rounded bg-border" />
        <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-border" />
        <div className="mt-4 h-6 w-1/4 animate-pulse rounded bg-border" />
      </div>
    </div>
  );
}

function PopularGifts() {
  const [gifts, setGifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const wishlist = useWishlist();

  useEffect(() => {
    let cancelled = false;
    fetch("/api/popular-gifts")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setGifts(data);
      })
      .catch(() => {
        // Silently fall back to nothing
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
          Popular Gift Ideas
        </h2>
        <p className="mt-3 text-lg text-text-secondary">
          See what other gift-givers are choosing this season.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : gifts.map((gift) => (
              <GiftCard
                key={gift.title}
                gift={gift}
                onWishlistToggle={wishlist.toggle}
                isWishlisted={wishlist.has(gift.title)}
              />
            ))}
      </div>

      <div className="mt-10 text-center">
        <Link
          to="/occasions"
          className="inline-flex items-center gap-2 rounded-xl border border-border px-8 py-3.5 text-base font-semibold text-text-secondary transition-all hover:border-primary/40 hover:text-primary hover:bg-primary-subtle"
        >
          View all occasions →
        </Link>
      </div>
    </section>
  );
}

// ─── Customer Reviews section ────────────────────────────────────────

const occasionEmojis = {
  anniversary: "💍",
  housewarming: "🏡",
  memorial: "🕊️",
  graduation: "🎓",
  "father's-day": "👔",
  birthday: "🎂",
  christmas: "🎄",
  "mothers-day": "🌸",
};

function ReviewsSection() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
          What Our Users Say
        </h2>
        <p className="mt-3 text-lg text-text-secondary">
          Real stories from real gift-givers.
        </p>
      </div>

      {/* 2-col grid instead of 4 — more readable */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {customerReviews.map((review, i) => (
          <article
            key={i}
            className="flex flex-col rounded-2xl border border-border bg-surface p-6 transition-all hover:border-primary/30 hover:bg-surface-hover"
          >
            <StarRating rating={review.rating} />
            <p className="mt-4 flex-1 text-sm leading-relaxed text-text-secondary">
              "{review.comment}"
            </p>
            <div className="mt-5 flex items-center gap-3 border-t border-border pt-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/20 text-sm font-bold text-primary">
                {review.name.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-semibold text-text">{review.name}</p>
                <p className="text-xs text-text-muted">{review.location}</p>
              </div>
            </div>
            {review.occasion && (
              <span className="mt-3 inline-flex w-fit items-center gap-1 rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-text-muted">
                {occasionEmojis[review.occasion] || "🎁"} {review.occasion.replace(/-/g, " ")}
              </span>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

// ─── Page ────────────────────────────────────────────────────────────

export default function Home({ onSearch }) {
  return (
    <div className="relative overflow-hidden">
      {/* No decorative glow — removed AI design tell */}

      {/* Hero */}
      <section className="mx-auto w-full max-w-7xl px-4 pt-16 pb-8 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-5xl font-extrabold tracking-tight text-text sm:text-6xl lg:text-7xl">
            Find the perfect gift
            <br />
            <span className="text-primary">for anyone</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-text-secondary sm:text-xl">
            Just describe who you're buying for and we'll find something great.
          </p>
        </div>

        <div className="mt-14">
          <SearchBar onSearch={onSearch} />
        </div>
      </section>

      {/* Stats bar removed — vague numbers with no context (AI design tell #11) */}

      {/* Popular gifts */}
      <PopularGifts />

      {/* Customer reviews */}
      <ReviewsSection />
    </div>
  );
}
