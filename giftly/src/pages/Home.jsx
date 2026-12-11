import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Shuffle, Search, Gift, X, Heart, Leaf, Cake, Snowflake, ChevronDown, Wallet, ArrowRight } from "lucide-react";
import GiftCard from "../components/GiftCard";
import useWishlist from "../hooks/useWishlist";
import { useAiLoading } from "../context/AiLoadingContext";

const examples = [
  { label: "Birthday", text: "a birthday gift for someone who loves baking", icon: Cake },
  { label: "For my partner", text: "for my partner who loves cooking together", icon: Heart },
  { label: "Secret Santa", text: "a Secret Santa gift for a coffee-loving colleague", icon: Snowflake },
  { label: "Nature lover", text: "for someone who loves hiking and birdwatching", icon: Leaf },
];

const morePresets = [
  { title: "Recipient", options: ["Mum", "Dad", "Partner", "Best Friend", "Boss", "Teacher", "Child", "Grandparent"] },
  { title: "Occasion", options: ["Birthday", "Christmas", "Wedding", "Anniversary", "Valentine's Day", "Mother's Day", "Father's Day", "Graduation", "Housewarming", "Sympathy"] },
];

const surprisePrompts = [
  "My sister, 28, loves yoga and sustainable living, budget £60",
  "A colleague retiring after 40 years in engineering",
  "My best friend who collects vintage cameras",
  "My niece turning 7, obsessed with dinosaurs right now",
  "Someone who has everything and doesn't need anything practical",
  "My partner who just got into cooking Italian food",
  "A teacher who works at a primary school",
  "My grandad who loves gardening and the outdoors",
];

function SearchBar({ onSearch }) {
  const [query, setQuery] = useState("");
  const [budget, setBudget] = useState(100);
  const input = useRef(null);
  const { aiLoading } = useAiLoading();
  const limit = 280;

  const withPreset = (text) => query.trim() ? `${query}${/[,\s]$/.test(query) ? " " : ", "}${text}` : text;
  const presetProps = (text) => ({
    type: "button",
    disabled: query.includes(text) || withPreset(text).length > limit,
    onClick: () => {
      setQuery(withPreset(text));
      input.current?.focus();
    },
  });

  return (
    <form className="discovery-card" onSubmit={(event) => {
      event.preventDefault();
      if (query.trim() && !aiLoading) onSearch(query, budget);
    }}>
      <label className="field-label" htmlFor="recipient">Who are you shopping for?</label>
      <div className="recipient-field">
        <Search size={19} aria-hidden="true" />
        <textarea id="recipient" ref={input} maxLength={limit} value={query} rows={2}
          placeholder="e.g. My dad, 60, loves fishing and spending time outdoors..."
          aria-describedby="query-count" onChange={(event) => setQuery(event.target.value)} />
        {query && <button type="button" className="clear-query" aria-label="Clear search" onClick={() => {
          setQuery("");
          setBudget(100);
          input.current?.focus();
        }}><X size={16} /></button>}
        <span id="query-count">{query.length}/{limit}</span>
      </div>
      <div className="example-chips">
        {examples.map(({ label, text, icon: Icon }) => (
          <button key={label} {...presetProps(text)}><Icon size={14} />{label}</button>
        ))}
        <details className="more-prompts">
          <summary>More <ChevronDown size={13} /></summary>
          <div className="prompt-options">
            {morePresets.map(({ title, options }) => <fieldset key={title}>
              <legend>{title}</legend>
              {options.map(option => <button key={option} {...presetProps(option)}>{option}</button>)}
            </fieldset>)}
          </div>
        </details>
      </div>
      <div className="budget-field">
        <div className="flex items-center justify-between">
          <label htmlFor="budget" className="field-label inline-flex items-center gap-2"><Wallet size={17} />Your budget</label>
          <output htmlFor="budget">£{budget}</output>
        </div>
        <input id="budget" type="range" min="0" max="500" step="5" value={budget} aria-valuetext={`£${budget}`}
          style={{ "--progress": `${budget / 5}%` }} onChange={(event) => setBudget(Number(event.target.value))} />
        <div className="range-labels" aria-hidden="true"><span>£0</span><span>£500</span></div>
      </div>
      <div className="search-actions">
        <button type="submit" className="action-primary" disabled={!query.trim() || aiLoading}><Gift size={18} />Find gifts</button>
        <button type="button" className="action-secondary" onClick={() => {
          setQuery(surprisePrompts[Math.floor(Math.random() * surprisePrompts.length)]);
          input.current?.focus();
        }}><Shuffle size={17} />Surprise me</button>
      </div>
    </form>
  );
}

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

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
      {(loading || gifts.length > 0) && <h2 className="mb-6 text-3xl font-extrabold">Popular gift ideas</h2>}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : gifts.map((gift) => (
              <GiftCard
                key={gift.title}
                gift={gift}
                onWishlistToggle={() => wishlist.toggleProduct(gift)}
                isWishlisted={wishlist.hasProduct(gift)}
              />
            ))}
      </div>

      <div className={loading || gifts.length ? "mt-8 text-center" : "text-center"}>
        <Link
          to="/occasions"
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-8 py-3.5 text-base font-semibold text-text-secondary transition-colors hover:border-secondary hover:text-primary-hover hover:bg-primary-subtle"
        >
          Browse occasions <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}

export default function Home({ onSearch }) {
  return (
    <>
      <section className="discovery">
        <div className="hero-intro">
          <h1>Stuck on a gift? Tell us who it's for.</h1>
          <p className="hero-copy">Describe them in a sentence and set a budget. Giftly suggests ideas and finds real products from UK shops, with prices and links.</p>
        </div>
        <SearchBar onSearch={onSearch} />
      </section>
      <PopularGifts />
    </>
  );
}
