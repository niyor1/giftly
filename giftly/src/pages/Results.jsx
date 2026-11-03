import { useState, useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  Filter,
  X,
  RefreshCw,
  Share2,
  Mail,
  ChevronDown,
  Gift,
} from "lucide-react";
import Toast from "../components/Toast";
import EmailModal from "../components/EmailModal";
import useGiftSearch from "../hooks/useGiftSearch";
import { useAiLoading } from "../context/AiLoadingContext";

// ─── Data constants ────────────────────────────────────────────────

const allCategories = [
  "Art & Decor",
  "Home & Living",
  "Gardening",
  "Personalized Gifts",
  "Food & Drink",
  "Accessories",
  "Wellness",
  "Toys & Games",
  "Kitchen & Dining",
  "Electronics",
  "Beauty & Fragrance",
];

const occasionEmojis = {
  anniversary: "💍",
  housewarming: "🏡",
  memorial: "🕊️",
  graduation: "🎓",
  "father's-day": "👔",
  birthday: "🎂",
  christmas: "🎄",
  "valentines-day": "❤️",
  "mothers-day": "🌸",
};

// ─── Skeleton loading grid ─────────────────────────────────────────

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface"
        >
          {/* Image placeholder */}
          <div className="aspect-[3/2] animate-pulse bg-surface-hover" />

          {/* Content placeholders */}
          <div className="flex flex-1 flex-col p-5">
            <div className="h-3 w-20 animate-pulse rounded bg-border" />
            <div className="mt-2 h-5 w-3/4 animate-pulse rounded bg-border" />
            <div className="mt-3 h-3 w-full animate-pulse rounded bg-border" />
            <div className="mt-1 h-3 w-5/6 animate-pulse rounded bg-border" />

            {/* Rating placeholder */}
            <div className="mt-4 flex items-center gap-2">
              <div className="h-3 w-16 animate-pulse rounded bg-border" />
              <div className="h-3 w-8 animate-pulse rounded bg-border" />
            </div>

            {/* Price + CTA placeholder */}
            <div className="mt-auto pt-4">
              <div className="flex items-center justify-between border-t border-border">
                <div className="h-4 w-20 animate-pulse rounded bg-accent/20" />
                <div className="h-8 w-24 animate-pulse rounded-lg bg-primary-subtle" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Error state ────────────────────────────────────────────────────

function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/[0.03] py-24 text-center">
      <div className="rounded-full bg-red-500/10 p-6">
        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-red-400"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
      </div>
      <h3 className="mt-6 text-xl font-bold text-text">
        Unable to fetch gift ideas
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-text-muted">
        {message || "We couldn't connect to the gift recommendation service. Please try again later."}
      </p>
      <button
        onClick={onRetry}
        className="mt-8 flex items-center gap-2 rounded-xl bg-primary px-8 py-3 text-base font-bold text-bg shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover"
      >
        <RefreshCw size={18} />
        Try again
      </button>
    </div>
  );
}

// ─── Product card component ─────────────────────────────────────────

function ProductCard({ product }) {
  const [imgError, setImgError] = useState(false);

  if (!product) return null;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all hover:border-primary/40">
      {/* Image */}
      <div className="relative aspect-[3/2] overflow-hidden bg-surface-hover">
        {!imgError ? (
          <img
            src={product.thumbnail || "https://placehold.co/400x400/1a0533/d4734e?text=Gift+Idea"}
            alt={product.title || "Gift Idea"}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <img
            src="https://placehold.co/400x400/1a0533/d4734e?text=Gift+Idea"
            alt="Gift Idea"
            className="h-full w-full object-cover"
          />
        )}

        {/* Wishlist heart */}
        <button
          type="button"
          className="absolute right-3 top-3 rounded-full bg-black/40 p-2 text-text-secondary backdrop-blur-sm transition-all hover:bg-black/60 group-hover:bg-black/50"
          aria-label="Add to wishlist"
        >
          <Gift size={18} className="text-text-secondary" />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        {product.retailer && (
          <p className="text-xs font-medium uppercase tracking-widest text-text-muted">
            {product.retailer}
          </p>
        )}
        <h3 className="mt-1.5 text-lg font-bold leading-snug text-text group-hover:text-primary transition-colors">
          {product.title || "Gift Idea"}
        </h3>
        <p className="mt-4 flex items-center justify-between border-t border-border pt-4">
          <span className="text-sm font-bold text-accent">
            {product.price ? product.price : "Price unavailable"}
          </span>
          <a
            href={product.productLink || "#"}
            rel="noopener noreferrer"
            target="_blank"
            className="rounded-lg bg-primary-subtle px-4 py-2 text-sm font-semibold text-primary transition-all hover:bg-primary hover:text-bg"
          >
            Buy Now
          </a>
        </p>
      </div>
    </article>
  );
}

// ─── Sidebar component ─────────────────────────────────────────────

function ResultsSidebar({
  budget,
  onBudgetChange,
  categories,
  onCategoryToggle,
  occasion,
  onOccasionChange,
  onClearFilters,
  hasActiveFilters,
}) {
  return (
    <aside className="w-full space-y-8 lg:w-72 lg:flex-shrink-0">
      {/* Budget */}
      <div>
        <h3 className="mb-4 text-sm font-semibold text-text-secondary uppercase tracking-widest">
          Max Budget
        </h3>
        <div className="space-y-3">
          <input
            type="range"
            min={0}
            max={500}
            step={5}
            value={budget}
            onChange={(e) => onBudgetChange(Number(e.target.value))}
            className="w-full accent-primary cursor-pointer"
          />
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-muted">£0</span>
            <span className="font-bold text-accent">£{budget}</span>
            <span className="text-text-muted">£500</span>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div>
        <h3 className="mb-4 text-sm font-semibold text-text-secondary uppercase tracking-widest">
          Category
        </h3>
        <div className="space-y-2.5">
          {allCategories.map((cat) => (
            <label key={cat} className="flex cursor-pointer items-center gap-2.5 group">
              <input
                type="checkbox"
                checked={categories.includes(cat)}
                onChange={() => onCategoryToggle(cat)}
                className="h-4 w-4 rounded border-border bg-surface text-primary accent-primary focus:ring-primary/30 cursor-pointer"
              />
              <span className="text-sm text-text-secondary group-hover:text-text transition-colors">
                {cat}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Occasion */}
      <div>
        <h3 className="mb-4 text-sm font-semibold text-text-secondary uppercase tracking-widest">
          Occasion
        </h3>
        <select
          value={occasion}
          onChange={(e) => onOccasionChange(e.target.value)}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-text focus:border-primary/40 focus:outline-none cursor-pointer"
        >
          <option value="" className="text-text-muted">All occasions</option>
          {Object.entries(occasionEmojis).map(([key, emoji]) => (
            <option key={key} value={key} className="text-text">
              {emoji} {key.replace(/-/g, " ")}
            </option>
          ))}
        </select>
      </div>

      {/* Clear filters */}
      {hasActiveFilters && (
        <button
          onClick={onClearFilters}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-border py-2.5 text-sm font-medium text-primary transition-all hover:bg-primary-subtle"
        >
          <X size={14} />
          Clear filters
        </button>
      )}
    </aside>
  );
}

// ─── Page ──────────────────────────────────────────────────────────

export default function Results() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const urlBudget = searchParams.get("budget") ?? "500";
  const { setAiLoading } = useAiLoading();

  // Gift search hook (AI-powered, SSE streaming)
  const { results: aiResults, loading: aiLoading, error: aiError, isDone, search } = useGiftSearch();

  // Results is now a flat array of products directly from the API
  const products = aiResults;

  // State
  const [query, setQuery] = useState(initialQuery);
  const [budget, setBudget] = useState(() => {
    const parsed = Math.min(Number(urlBudget), 500);
    return isNaN(parsed) || parsed < 0 ? 500 : parsed;
  });
  const [categories, setCategories] = useState([]);
  const [occasion, setOccasion] = useState("");
  const [sortBy, setSortBy] = useState("relevance");
  const [showSidebarMobile, setShowSidebarMobile] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastType, setToastType] = useState("success");

  // Sync hook loading state to global context so other pages can check it
  useEffect(() => {
    setAiLoading(aiLoading);
  }, [aiLoading, setAiLoading]);

  // Trigger search when query changes (and has content)
  useEffect(() => {
    if (initialQuery.trim()) {
      setAiLoading(true);
      search(initialQuery, budget);
    }
    // Only run on mount — don't re-run when budget changes (that's handled by filter)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  // Update URL when query changes
  const updateQuery = useCallback(
    (newQuery) => {
      setQuery(newQuery);
      if (newQuery.trim()) {
        setSearchParams({ q: newQuery });
      } else {
        setSearchParams({});
      }
    },
    [setSearchParams],
  );

  // Trigger AI search from the inline query input
  const handleSearch = useCallback(() => {
    if (!query.trim()) return;
    search(query, budget);
  }, [query, budget, search]);

  // Share results
  const handleShare = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setToastMsg("Link copied to clipboard!");
      setToastType("info");
    } catch {
      setToastMsg("Could not copy link.");
      setToastType("success");
    }
  }, []);

  // Email list
  const handleEmailSubmit = useCallback((email) => {
    setEmailOpen(false);
    setToastMsg(`Gift list sent to ${email}!`);
    setToastType("success");
  }, []);

  // Filter management
  const toggleCategory = useCallback((cat) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  }, []);

  const clearFilters = useCallback(() => {
    setBudget(500);
    setCategories([]);
    setOccasion("");
    setSortBy("relevance");
  }, []);

  const hasActiveFilters = categories.length > 0 || occasion !== "" || budget < 500;

  // Retry handler
  const handleRetry = useCallback(() => {
    if (query.trim()) {
      search(query, budget);
    }
  }, [query, budget, search]);

  // Guard against empty results (only after stream is complete)
  if (aiResults?.length === 0 && !aiLoading && !aiError && isDone?.current) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface py-24 text-center">
        <Search size={48} className="mb-4 text-text-muted/30" />
        <h3 className="text-xl font-bold text-text">No gifts found</h3>
        <p className="mt-2 max-w-sm text-sm text-text-muted">
          Try adjusting your budget, categories, or search query to find more results.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        {query && (
          <>
            <p className="text-sm font-semibold text-primary uppercase tracking-widest">
              Search results
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
              Gift ideas for:{" "}
              <span className="text-primary">{query}</span>
            </h1>
          </>
        )}
        <p className="mt-2 text-sm text-text-secondary">
          {aiLoading
            ? "Searching with Gemini AI…"
            : aiError
              ? "Unable to load results"
              : `${products.length} product${products.length !== 1 ? "s" : ""} found`}
        </p>
      </div>

      {/* Filter bar */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Sort + Share + Email */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none rounded-lg border border-border bg-surface py-2.5 pl-4 pr-10 text-sm text-text focus:border-primary/40 focus:outline-none cursor-pointer"
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="price-low">Price: Low → High</option>
              <option value="price-high">Price: High → Low</option>
              <option value="rating">Highest Rated</option>
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted"
            />
          </div>

          <button
            onClick={handleShare}
            className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-text-secondary transition-all hover:border-primary/40 hover:text-primary"
          >
            <Share2 size={16} />
            Share
          </button>

          <button
            onClick={() => setEmailOpen(true)}
            className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-text-secondary transition-all hover:border-primary/40 hover:text-primary"
          >
            <Mail size={16} />
            Email my list
          </button>
        </div>

        {/* Mobile sidebar toggle + Search again */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:w-auto sm:flex-1">
          <div className="relative w-full sm:w-72">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
              size={16}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => updateQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search again…"
              className="w-full rounded-lg border border-border bg-surface py-2.5 pl-9 pr-4 text-sm text-text placeholder-text-muted focus:border-primary/40 focus:outline-none"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={!query.trim() || aiLoading}
            className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-bg shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Gift size={16} />
            Search
          </button>
          <button
            onClick={() => setShowSidebarMobile(!showSidebarMobile)}
            className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-text-secondary transition-all hover:border-primary/40 hover:text-primary sm:hidden"
          >
            <Filter size={16} />
            Filters
          </button>
        </div>
      </div>

      {/* Mobile sidebar overlay */}
      {showSidebarMobile && (
        <div className="fixed inset-0 z-50 lg:hidden" onClick={() => setShowSidebarMobile(false)}>
          <div className="absolute inset-0 bg-black/60" />
          <div className="absolute right-0 top-0 h-full w-[85vw] sm:w-80 max-w-sm overflow-y-auto border-l border-border bg-surface p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-text">Filters</h2>
              <button
                onClick={() => setShowSidebarMobile(false)}
                className="rounded-full p-2 text-text-muted hover:text-text"
              >
                <X size={20} />
              </button>
            </div>
            <ResultsSidebar
              budget={budget}
              onBudgetChange={setBudget}
              categories={categories}
              onCategoryToggle={toggleCategory}
              occasion={occasion}
              onOccasionChange={setOccasion}
              onClearFilters={clearFilters}
              hasActiveFilters={hasActiveFilters}
            />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar (desktop) */}
        <div className="hidden lg:block">
          <ResultsSidebar
            budget={budget}
            onBudgetChange={setBudget}
            categories={categories}
            onCategoryToggle={toggleCategory}
            occasion={occasion}
            onOccasionChange={setOccasion}
            onClearFilters={clearFilters}
            hasActiveFilters={hasActiveFilters}
          />
        </div>

        {/* Results */}
        <div className="flex-1">
          {aiLoading && products.length === 0 ? (
            <>
              {/* Loading state — simple text, no bouncing emoji or pulsing dots */}
              <div className="mb-8 flex items-center gap-3 rounded-xl border border-primary/20 bg-primary-subtle px-6 py-5">
                <span className="text-2xl">🎁</span>
                <p className="text-base font-medium text-primary">
                  Finding perfect gifts…
                </p>
              </div>
              <LoadingSkeleton />
            </>
          ) : aiLoading && products.length > 0 ? (
            <>
              {/* Streaming — show partial results */}
              <div className="mb-4 flex items-center gap-2 text-sm text-primary">
                <span className="inline-block h-2 w-2 rounded-full bg-primary" />
                Showing {products.length} result{products.length !== 1 ? "s" : ""}…
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product, idx) => (
                  <ProductCard key={`${product.title}_${idx}`} product={product} />
                ))}
              </div>
            </>
          ) : aiError ? (
            <>
              <ErrorState message={aiError} onRetry={handleRetry} />
            </>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product, idx) => (
                <ProductCard key={`${product.title}_${idx}`} product={product} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface py-24 text-center">
              <Search size={48} className="mb-4 text-text-muted/30" />
              <h3 className="text-xl font-bold text-text">No gifts found</h3>
              <p className="mt-2 max-w-sm text-sm text-text-muted">
                Try adjusting your budget, categories, or search query to find more results.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Email modal */}
      <EmailModal open={emailOpen} onClose={() => setEmailOpen(false)} onSubmit={handleEmailSubmit} />

      {/* Toast */}
      <Toast message={toastMsg} type={toastType} onDismiss={() => setToastMsg("")} />
    </div>
  );
}
