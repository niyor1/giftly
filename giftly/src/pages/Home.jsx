import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, History } from "lucide-react";
import GiftSearchForm from "../components/GiftSearchForm";
import GiftCard from "../components/GiftCard";
import useWishlist from "../hooks/useWishlist";
import { readRecent, clearRecent } from "../utils/recent";
import { formatBudget, searchParams } from "../utils/search";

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

function GiftSuggestions() {
  const [recent, setRecent] = useState(readRecent);
  useEffect(() => {
    const refresh = () => setRecent(readRecent());
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);

  const [gifts, setGifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const wishlist = useWishlist();

  useEffect(() => {
    let cancelled = false;
    fetch("/api/popular-gifts")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data)) setGifts(data);
      })
      .catch(() => {
        // Silently fall back to nothing
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const grid = "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3";
  const card = (gift, index) => (
    <GiftCard
      key={`${gift.productLink || gift.title}-${index}`}
      gift={gift}
      onWishlistToggle={() => wishlist.toggleProduct(gift)}
      isWishlisted={wishlist.hasProduct(gift)}
    />
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-9 px-4 pb-6 sm:px-6 lg:px-8">
      <div className="text-center">
        <Link to="/occasions" className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-3 font-semibold text-text-secondary hover:bg-primary-subtle hover:text-primary-hover">
          Browse occasions <ArrowRight size={16} />
        </Link>
      </div>

      {(recent.searches.length > 0 || recent.gifts.length > 0) && (
        <section aria-label="Recent activity">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-2xl font-bold">{recent.searches.length ? "Recent searches" : "Recently viewed"}</h2>
            <button className="py-2 font-semibold text-primary-hover hover:underline" onClick={() => {
              clearRecent();
              setRecent(readRecent());
            }}>Clear history</button>
          </div>
          {recent.searches.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {recent.searches.map(({ query, budget }) => {
                const params = searchParams(query, budget);
                return (
                  <Link key={params.toString()} to={`/results?${params}`} className="inline-flex max-w-full items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 hover:bg-primary-subtle">
                    <History size={16} className="shrink-0 text-primary-hover" />
                    <span className="truncate">{query}</span>
                    <span className="shrink-0 text-sm text-text-muted">{formatBudget(budget)}</span>
                  </Link>
                );
              })}
            </div>
          )}
          {recent.gifts.length > 0 && (
            <>
              {recent.searches.length > 0 && <h2 className="mt-8 mb-4 text-2xl font-bold">Recently viewed</h2>}
              <div className={grid}>{recent.gifts.map(card)}</div>
            </>
          )}
        </section>
      )}

      {(loading || gifts.length > 0) && (
        <section>
          <h2 className="mb-6 text-3xl font-extrabold">Popular gift ideas</h2>
          <div className={grid}>
            {loading ? Array.from({ length: 6 }, (_, i) => <SkeletonCard key={i} />) : gifts.map(card)}
          </div>
        </section>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <section className="discovery">
        <div className="hero-intro">
          <h1>Who’s it for?</h1>
          <p className="hero-copy">Find gifts that fit your budget, with prices and links to UK shops.</p>
        </div>
        <GiftSearchForm />
      </section>
      <GiftSuggestions />
    </>
  );
}
