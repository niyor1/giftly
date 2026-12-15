import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, RefreshCw, Share2, Mail, ChevronDown, Link2, SlidersHorizontal } from "lucide-react";
import ActionMenu from "../components/ActionMenu";
import GiftFilters from "../components/GiftFilters";
import GiftCard from "../components/GiftCard";
import Logo from "../components/Logo";
import useWishlist from "../hooks/useWishlist";
import Toast from "../components/Toast";
import EmailModal from "../components/EmailModal";
import useGiftSearch from "../hooks/useGiftSearch";
import { parsePriceForSort } from "../utils/helpers";
import { formatBudget, readBudget, searchParams, QUERY_LIMIT } from "../utils/search";

// ─── Skeleton loading grid ─────────────────────────────────────────

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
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

const sortLabels = { relevance: "Sort", "price-low": "Price ↑", "price-high": "Price ↓", rating: "Rating" };

function filterProducts(results, { budget, categories, occasion }, sortBy) {
  const products = results.filter(item => {
    const price = parsePriceForSort(item.price);
    return (budget == null || (price != null && price <= budget))
      && (!categories.length || categories.includes(item.category))
      && (!occasion || item.occasion === occasion);
  });
  if (sortBy === "price-low" || sortBy === "price-high") {
    products.sort((a, b) => {
      const left = parsePriceForSort(a.price);
      const right = parsePriceForSort(b.price);
      if (left === null || right === null) return Number(left === null) - Number(right === null);
      return sortBy === "price-low" ? left - right : right - left;
    });
  } else if (sortBy === "rating") products.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  return products;
}

export default function Results() {
  const [params] = useSearchParams();
  const initialQuery = params.get("q")?.trim().slice(0, QUERY_LIMIT) || "";
  const submittedBudget = readBudget(params.get("budget"));
  return <GiftResults key={params.toString()} initialQuery={initialQuery} submittedBudget={submittedBudget} />;
}

function GiftResults({ initialQuery, submittedBudget }) {
  const [, setParams] = useSearchParams();
  const wishlist = useWishlist();
  const { results, loading, error, search } = useGiftSearch();
  const [query, setQuery] = useState(initialQuery);
  const [filters, setFilters] = useState({ budget: submittedBudget, categories: [], occasion: "" });
  const [sortBy, setSortBy] = useState("relevance");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Applying filters narrows the current results without another API call.
  useEffect(() => {
    if (initialQuery) search(initialQuery, submittedBudget);
  }, [initialQuery, submittedBudget, search]);

  const products = filterProducts(results, filters, sortBy);
  const { budget, categories, occasion } = filters;
  const hasFilters = categories.length > 0 || Boolean(occasion);
  const shareUrl = new URL(`/results?${searchParams(initialQuery, budget)}`, window.location.origin);

  const handleSearch = event => {
    event.preventDefault();
    if (!query.trim() || loading) return;
    if (query.trim() === initialQuery && budget === submittedBudget) search(query, budget);
    else setParams(searchParams(query, budget));
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl.href);
      setToast({ message: "Search link copied!", type: "info" });
    } catch {
      setToast({ message: "Could not copy link.", type: "error" });
    }
  };

  const handleEmailSubmit = email => {
    const lines = products.map(gift => [gift.title, gift.price, gift.productLink].filter(Boolean).join(" · "));
    const subject = encodeURIComponent(`Giftly ideas for ${initialQuery}`);
    const body = encodeURIComponent([...lines, "", shareUrl.href].join("\n"));
    window.location.href = `mailto:${encodeURIComponent(email)}?subject=${subject}&body=${body}`;
    setEmailOpen(false);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-9 lg:px-8">
      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-5">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Gift ideas</h1>
        <ActionMenu label="Share" trigger={<><Share2 size={17} />Share</>}>
          <button onClick={handleShare}><Link2 size={17} />Copy search link</button>
          <button onClick={() => setEmailOpen(true)} disabled={!products.length} className="disabled:opacity-50">
            <Mail size={17} />Email my list
          </button>
        </ActionMenu>
      </div>
      <div className="mb-5 flex flex-col gap-3 md:mb-7 md:flex-row md:items-center md:gap-6">
        <form onSubmit={handleSearch} className="flex min-w-0 flex-1 gap-2">
          <input type="text" value={query} aria-label="Search again" maxLength={QUERY_LIMIT}
            onChange={event => setQuery(event.target.value)} placeholder="Who are you shopping for?"
            className="min-w-0 flex-1 rounded-xl border border-[#d4d3dc] bg-surface px-3 py-2.5" />
          <button type="submit" aria-label="Search" disabled={!query.trim() || loading}
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-hover text-white hover:bg-[#4a2fa6] disabled:opacity-50">
            <Search size={18} />
          </button>
        </form>
        <div className="flex flex-wrap items-center gap-2 text-[15px] font-semibold">
          <span aria-live="polite" className="mr-auto md:mr-2">
            {loading ? "Searching…" : error ? "Search failed" : `${products.length} gift${products.length === 1 ? "" : "s"}`}
          </span>
          <label className="relative flex min-h-11 items-center gap-2 rounded-xl border border-border bg-surface px-3 focus-within:ring-2 focus-within:ring-primary-hover">
            {sortLabels[sortBy]}
            <ChevronDown size={15} />
            <select aria-label="Sort gifts" value={sortBy} onChange={event => setSortBy(event.target.value)}
              className="absolute inset-0 size-full cursor-pointer opacity-0">
              <option value="relevance">Relevance</option>
              <option value="price-low">Lowest price</option>
              <option value="price-high">Highest price</option>
              {results.some(item => item.rating != null) && <option value="rating">Highest rated</option>}
            </select>
          </label>
          <button onClick={() => setFiltersOpen(true)} aria-label={`Filters, ${formatBudget(budget)}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-surface px-3 hover:bg-primary-subtle">
            <SlidersHorizontal size={15} />
            {budget == null ? "Filters" : formatBudget(budget)}
            {hasFilters && <span className="text-primary-hover">+{categories.length + Number(Boolean(occasion))}</span>}
          </button>
        </div>
      </div>

      {filtersOpen && <GiftFilters products={results} filters={filters}
        onClose={() => setFiltersOpen(false)}
        onApply={next => { setFilters(next); setFiltersOpen(false); }} />}
      {loading ? (
        <>
          <div role="status" className="mb-6 flex items-center gap-3 rounded-xl bg-primary-subtle px-6 py-4 font-medium text-primary-hover">
            <Logo symbol alt="" className="size-9" />Finding thoughtful gift ideas…
          </div>
          <LoadingSkeleton />
        </>
      ) : error ? (
        <ErrorState message={error} onRetry={handleSearch} />
      ) : products.length > 0 ? (
        <div className="gift-results grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((gift, index) => (
            <GiftCard key={`${gift.productLink || gift.title}_${index}`} gift={gift}
              isWishlisted={wishlist.hasProduct(gift)} onWishlistToggle={() => wishlist.toggleProduct(gift)} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-2xl border border-border bg-surface px-6 py-16 text-center">
          <Search size={36} className="mb-4 text-text-muted" aria-hidden="true" />
          <h2 className="text-2xl font-bold">{initialQuery ? "No gifts match" : "Who are you shopping for?"}</h2>
          <p className="mt-2 max-w-sm text-text-secondary">
            {initialQuery ? "Try a higher budget, fewer filters or a different description." : "Tell us a little about them to get started."}
          </p>
          {results.length > 0 && <button className="action-secondary mt-3" onClick={() => setFiltersOpen(true)}>Edit filters</button>}
        </div>
      )}
      {emailOpen && <EmailModal onClose={() => setEmailOpen(false)} onSubmit={handleEmailSubmit} />}
      {toast && <Toast {...toast} onDismiss={() => setToast(null)} />}
    </div>
  );
}
