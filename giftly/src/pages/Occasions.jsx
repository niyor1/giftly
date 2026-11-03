import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { occasions, recipientPresets } from "../data/mockData";

// ─── Helpers ──────────────────────────────────────────────────────

// Determine which 3 occasions are "popular right now" based on current month
function getPopularOccasions() {
  const month = new Date().getMonth(); // 0-indexed: 0=Jan, 5=June, etc.
  const popularMap = {
    0: ["Christmas", "New Year"], // January
    2: ["Easter"], // March
    3: ["Mother's Day", "Earth Day"], // April
    4: ["Father's Day", "Graduation"], // May
    5: ["Father's Day", "Summer", "Birthday"], // June
    6: ["Back to School", "Summer"], // July
    8: ["Labor Day", "Fall"], // September
    10: ["Halloween", "Thanksgiving"], // November
    11: ["Christmas", "Hanukkah"], // December
  };
  const names = popularMap[month] || ["Birthday", "Wedding"];

  return occasions.filter((o) => names.includes(o.name));
}

// ─── Occasion Card component ──────────────────────────────────────

function OccasionCard({ occasion, onClick }) {
  return (
    <button
      onClick={() => onClick(occasion.examplePrompt)}
      className="group flex flex-col items-center gap-4 rounded-2xl border border-border bg-surface p-8 text-center transition-all hover:border-primary/40 hover:bg-surface-hover"
    >
      <span className="text-5xl">
        {occasion.emoji}
      </span>
      <h3 className="text-xl font-bold text-text group-hover:text-primary transition-colors">
        {occasion.name}
      </h3>
      <p className="max-w-xs text-sm leading-relaxed text-text-secondary">
        {occasion.examplePrompt}
      </p>
      <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-primary opacity-80 group-hover:opacity-100 transition-all">
        Explore gifts
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </span>
    </button>
  );
}

// ─── Recipient Card component ──────────────────────────────────────

function RecipientCard({ preset, onClick }) {
  return (
    <button
      onClick={() => onClick(preset.promptHint)}
      className="group flex items-center gap-4 rounded-xl border border-border bg-surface p-5 text-left transition-all hover:border-primary/40 hover:bg-surface-hover"
    >
      <span className="text-3xl">
        {preset.emoji}
      </span>
      <div>
        <h3 className="font-semibold text-text group-hover:text-primary transition-colors">
          {preset.label}
        </h3>
        <p className="text-sm text-text-muted italic">"{preset.promptHint}"</p>
      </div>
    </button>
  );
}

// ─── Page ──────────────────────────────────────────────────────────

export default function Occasions() {
  const navigate = useNavigate();
  const [searchFilter, setSearchFilter] = useState("");

  const popular = useMemo(() => getPopularOccasions(), []);

  const filteredOccasions = useMemo(
    () =>
      occasions.filter((o) =>
        o.name.toLowerCase().includes(searchFilter.toLowerCase())
      ),
    [searchFilter]
  );

  const handleNavigate = (query) => {
    navigate(`/results?q=${encodeURIComponent(query)}&budget=500`);
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Page hero */}
      <div className="mb-14 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-text sm:text-5xl">
          Shop by Occasion
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-text-secondary">
          Browse gift ideas organized by the special moments in your life.
        </p>

        {/* Search filter */}
        <div className="mx-auto mt-8 w-full max-w-md">
          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"
              size={18}
            />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search occasions…"
              className="w-full rounded-xl border border-border bg-surface py-3 pl-12 pr-4 text-sm text-text placeholder-text-muted focus:border-primary/40 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Popular right now — removed uppercase label above heading (AI design tell #4) */}
      <section className="mb-16">
        <h2 className="mb-8 text-center text-lg font-semibold text-text">
          Popular Right Now
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {popular.map((occasion) => (
            <button
              key={occasion.name}
              onClick={() => handleNavigate(occasion.examplePrompt)}
              className="relative overflow-hidden rounded-2xl border-2 border-primary/40 bg-primary-subtle p-8 text-center transition-all hover:border-primary"
            >
              {/* Removed "Trending" pill badge (AI design tell #4) */}
              <span className="mt-6 block text-5xl">{occasion.emoji}</span>
              <h3 className="mt-4 text-xl font-bold text-primary">
                {occasion.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                {occasion.examplePrompt}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* All occasions grid — removed uppercase label above heading */}
      <section className="mb-16">
        <h2 className="mb-8 text-center text-lg font-semibold text-text">
          All Occasions
        </h2>
        {filteredOccasions.length === 0 ? (
          <p className="text-center text-text-muted">No occasions match "{searchFilter}"</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredOccasions.map((occasion) => (
              <OccasionCard key={occasion.name} occasion={occasion} onClick={handleNavigate} />
            ))}
          </div>
        )}
      </section>

      {/* Shop by Recipient — removed uppercase label above heading */}
      <section>
        <h2 className="mb-8 text-center text-lg font-semibold text-text">
          Shop by Recipient
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {recipientPresets.map((preset) => (
            <RecipientCard key={preset.label} preset={preset} onClick={handleNavigate} />
          ))}
        </div>
      </section>
    </div>
  );
}
