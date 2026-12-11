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
import Dialog from "../components/Dialog";
import GiftCard from "../components/GiftCard";
import Logo from "../components/Logo";
import useWishlist from "../hooks/useWishlist";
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

const occasionKeys = [
  "anniversary", "housewarming", "memorial", "graduation", "father's-day",
  "birthday", "christmas", "valentines-day", "mothers-day",
];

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
                <div className="h-4 w-20 animate-pulse rounded bg-border" />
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
    <div role="alert" className="flex flex-col items-center justify-center rounded-2xl border border-red-700/25 bg-surface px-6 py-20 text-center">
        <svg
          aria-hidden="true"
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-red-700"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
      <h2 className="mt-4 text-2xl font-bold text-text">
        We couldn't load gift ideas
      </h2>
      <p className="mx-auto mt-2 max-w-md leading-relaxed text-text-secondary">
        {message || "We couldn't connect to the gift recommendation service. Please try again later."}
      </p>
      <button
        onClick={onRetry}
        className="mt-6 flex items-center gap-2 rounded-xl bg-primary-hover px-8 py-3 text-base font-bold text-white transition-colors hover:bg-text"
      >
        <RefreshCw size={18} />
        Try again
      </button>
    </div>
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
  availableCategories,
  availableOccasions,
}) {
  return (
    <aside className="w-full space-y-6 lg:w-60 lg:rounded-2xl lg:border lg:border-border lg:bg-surface lg:p-5">
      {/* Budget */}
      <div>
        <h2 className="mb-3 text-lg font-bold">Max budget</h2>
        <div className="space-y-3">
          <input
            aria-label="Maximum budget in pounds"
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
            <span className="font-bold text-primary-hover">£{budget}</span>
            <span className="text-text-muted">£500</span>
          </div>
        </div>
      </div>

      {/* Show filters that the product data supports. */}
      {availableCategories.size > 0 && <div>
        <h2 className="mb-3 text-lg font-bold">Category</h2>
        <div className="space-y-2.5">
          {allCategories.filter(cat => availableCategories.has(cat)).map((cat) => (
            <label key={cat} className="flex cursor-pointer items-center gap-2.5 group">
              <input
                type="checkbox"
                checked={categories.includes(cat)}
                onChange={() => onCategoryToggle(cat)}
                className="h-4 w-4 rounded border-border bg-surface text-primary accent-primary focus:ring-primary/30 cursor-pointer"
              />
              <span className="text-text-secondary group-hover:text-text transition-colors">
                {cat}
              </span>
            </label>
          ))}
        </div>
      </div>}

      {availableOccasions.size > 0 && <div>
        <h2 className="mb-3 text-lg font-bold">Occasion</h2>
        <select
          aria-label="Occasion"
          value={occasion}
          onChange={(e) => onOccasionChange(e.target.value)}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-base text-text focus:border-primary-hover focus:outline-none cursor-pointer"
        >
          <option value="" className="text-text-muted">All occasions</option>
          {occasionKeys.filter((key) => availableOccasions.has(key)).map((key) => (
            <option key={key} value={key} className="text-text">
              {key.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())}
            </option>
          ))}
        </select>
      </div>}

      {/* Clear filters */}
      {hasActiveFilters && (
        <button
          onClick={onClearFilters}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-border py-2.5 text-sm font-medium text-primary-hover transition-all hover:bg-primary-subtle"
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

  const wishlist = useWishlist();
  const { results: aiResults, loading: aiLoading, error: aiError, search } = useGiftSearch();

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

  const priceOf = (item) => {
    const match = String(item.price ?? "").replaceAll(",", "").match(/\d+(?:\.\d+)?/);
    return match ? Number(match[0]) : null;
  };
  const availableCategories = new Set(aiResults.map(item => item.category).filter(Boolean));
  const availableOccasions = new Set(aiResults.map(item => item.occasion).filter(Boolean));
  const products = aiResults.filter(item => {
    const price = priceOf(item);
    return (budget === 500 || price === null || price <= budget)
      && (!categories.length || categories.includes(item.category))
      && (!occasion || item.occasion === occasion);
  });
  if (sortBy === "price-low" || sortBy === "price-high") {
    products.sort((a, b) => {
      const left = priceOf(a), right = priceOf(b);
      if (left === null || right === null) return Number(left === null) - Number(right === null);
      return sortBy === "price-low" ? left - right : right - left;
    });
  } else if (sortBy === "rating") products.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));

  // Sync hook loading state to global context so other pages can check it
  useEffect(() => {
    setAiLoading(aiLoading);
    return () => setAiLoading(false);
  }, [aiLoading, setAiLoading]);

  // Fetch the submitted search. Moving the filter slider only filters the current list.
  useEffect(() => {
    const amount = Number(urlBudget);
    const submittedBudget = Number.isFinite(amount) && amount >= 0 ? Math.min(amount, 500) : 500;
    setCategories([]);
    setOccasion("");
    setSortBy("relevance");
    setQuery(initialQuery);
    setBudget(submittedBudget);
    if (initialQuery.trim()) search(initialQuery, submittedBudget);
  }, [initialQuery, urlBudget, search]);

  const handleSearch = () => {
    if (!query.trim()) return;
    if (query === initialQuery && String(budget) === urlBudget) search(query, budget);
    else setSearchParams({ q: query, budget: String(budget) });
  };

  // Share results
  const handleShare = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setToastMsg("Link copied to clipboard!");
      setToastType("info");
    } catch {
      setToastMsg("Could not copy link.");
      setToastType("error");
    }
  }, []);

  const handleEmailSubmit = (email) => {
    const lines = products.map(gift => [gift.title, gift.price, gift.productLink].filter(Boolean).join(" · "));
    const subject = encodeURIComponent(`Giftly ideas for ${initialQuery}`);
    const body = encodeURIComponent([...lines, "", window.location.href].join("\n"));
    window.location.href = `mailto:${encodeURIComponent(email)}?subject=${subject}&body=${body}`;
    setEmailOpen(false);
  };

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

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        {initialQuery && (
          <>
            <h1 className="text-3xl font-extrabold text-text sm:text-4xl">
              Gift ideas for {initialQuery}
            </h1>
          </>
        )}
        <p className="mt-2 text-text-secondary">
          {aiLoading
            ? "Searching for gifts…"
            : aiError
              ? "Unable to load results"
              : `${products.length} product${products.length !== 1 ? "s" : ""} found`}
        </p>
      </div>

      {/* Filter bar */}
      <div className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        {/* Sort + Share + Email */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="relative">
            <select
              aria-label="Sort gifts"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none rounded-lg border border-border bg-surface py-2.5 pl-4 pr-10 text-sm text-text focus:border-primary/40 focus:outline-none cursor-pointer"
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="price-low">Price: Low → High</option>
              <option value="price-high">Price: High → Low</option>
              {aiResults.some(item => item.rating != null) && <option value="rating">Highest Rated</option>}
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
              aria-label="Search again"
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search again…"
              className="w-full rounded-lg border border-border bg-surface py-2.5 pl-9 pr-4 text-sm text-text placeholder-text-muted focus:border-primary/40 focus:outline-none"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={!query.trim() || aiLoading}
            className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Gift size={16} />
            Search
          </button>
          <button
            onClick={() => setShowSidebarMobile(!showSidebarMobile)}
            className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-text-secondary transition-all hover:border-primary/40 hover:text-primary lg:hidden"
          >
            <Filter size={16} />
            Filters
          </button>
        </div>
      </div>

      {/* Mobile sidebar overlay */}
      {showSidebarMobile && (
        <Dialog label="Gift filters" onClose={() => setShowSidebarMobile(false)}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-text">Filters</h2>
              <button
                aria-label="Close filters"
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
              availableCategories={availableCategories}
              availableOccasions={availableOccasions}
            />
        </Dialog>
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
            availableCategories={availableCategories}
            availableOccasions={availableOccasions}
          />
        </div>

        {/* Results */}
        <div className="min-w-0 flex-1">
          {aiLoading ? (
            <>
              <div role="status" className="mb-8 flex items-center gap-3 rounded-xl border border-primary/20 bg-primary-subtle px-6 py-5">
                <Logo symbol alt="" className="size-9" />
                <p className="text-base font-medium text-primary-hover">
                  Finding thoughtful gift ideas…
                </p>
              </div>
              <LoadingSkeleton />
            </>
          ) : aiError ? (
            <>
              <ErrorState message={aiError} onRetry={handleRetry} />
            </>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product, idx) => (
                <GiftCard key={`${product.title}_${idx}`} gift={product} isWishlisted={wishlist.hasProduct(product)} onWishlistToggle={() => wishlist.toggleProduct(product)} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-20 text-center">
              <Search size={36} className="mb-4 text-text-muted" aria-hidden="true" />
              <h2 className="text-2xl font-bold text-text">No gifts match</h2>
              <p className="mt-2 max-w-sm text-text-secondary">
                Try a higher budget, fewer filters, or a different description.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Email modal */}
      {emailOpen && <EmailModal onClose={() => setEmailOpen(false)} onSubmit={handleEmailSubmit} />}

      {/* Toast */}
      <Toast message={toastMsg} type={toastType} onDismiss={() => setToastMsg("")} />
    </div>
  );
}
