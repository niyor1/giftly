import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Cake, Heart, TreePine, Flower2, House, GraduationCap, HandHeart, Gift, Calendar, ArrowRight, Users, Baby, Handshake, Briefcase, Armchair, Headphones, PawPrint, User } from "lucide-react";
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

const occasionIcons = {
  Birthday: Cake, Anniversary: Heart, Christmas: TreePine, "Valentine's Day": Heart,
  "Mother's Day": Flower2, "Father's Day": Gift, Wedding: HandHeart,
  Graduation: GraduationCap, Housewarming: House, "Memorial / Sympathy": Flower2,
};

const recipientIcons = {
  "Partner / Spouse": Heart, Parent: Users, Child: Baby, Friend: Handshake,
  "Coworker / Boss": Briefcase, Grandparent: Armchair, Teenager: Headphones, "Pet Lover": PawPrint,
};

function OccasionCard({ occasion, onClick }) {
  const Icon = occasionIcons[occasion.name] ?? Calendar;
  return (
    <button
      onClick={() => onClick(occasion.examplePrompt)}
      className="group flex flex-col gap-3 rounded-2xl border border-border bg-surface p-6 text-left transition-colors hover:border-accent"
    >
      <h3 className="flex items-center gap-2.5 text-2xl font-bold">
        <Icon size={24} className="text-accent" aria-hidden="true" />
        {occasion.name}
      </h3>
      <p className="leading-relaxed text-text-secondary">{occasion.examplePrompt}</p>
      <span className="mt-auto inline-flex items-center gap-1 pt-2 font-semibold text-primary-hover group-hover:underline">
        See gift ideas <ArrowRight size={16} aria-hidden="true" />
      </span>
    </button>
  );
}

// ─── Compact row, used for the full occasion and recipient lists ─────

function ShortcutRow({ icon, title, hint, onClick }) {
  return (
    <li className="border-b border-border">
      <button
        onClick={onClick}
        className="group flex w-full items-start gap-3 py-4 text-left"
      >
        <span className="mt-0.5 shrink-0 text-primary-hover" aria-hidden="true">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-bold group-hover:text-primary-hover">{title}</span>
          <span className="block leading-relaxed text-text-secondary">{hint}</span>
        </span>
        <ArrowRight size={18} className="mt-1 shrink-0 text-text-muted transition-colors group-hover:text-primary-hover" aria-hidden="true" />
      </button>
    </li>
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
      <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-4xl font-extrabold sm:text-5xl">Gifts by occasion</h1>
          <p className="mt-3 max-w-xl text-lg text-text-secondary">
            Pick the moment or the person, and we'll start the search for you.
          </p>
        </div>

        {/* Search filter */}
        <div className="w-full md:max-w-xs">
          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"
              size={18}
            />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              aria-label="Search occasions"
              placeholder="Search occasions…"
              className="w-full rounded-xl border border-border bg-surface py-3 pl-12 pr-4 text-base text-text placeholder-text-muted focus:border-primary-hover focus:outline-none"
            />
          </div>
        </div>
      </div>

      {popular.length > 0 && !searchFilter && <section className="mb-16">
        <h2 className="mb-5 text-2xl font-bold">Popular right now</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map(occasion => <OccasionCard key={occasion.name} occasion={occasion} onClick={handleNavigate} />)}
        </div>
      </section>}

      <div className="grid gap-x-12 gap-y-16 lg:grid-cols-[3fr_2fr]">
        <section>
          <h2 className="mb-2 text-2xl font-bold">All occasions</h2>
          {filteredOccasions.length === 0 ? (
            <p className="py-4 text-text-secondary">No occasions match "{searchFilter}"</p>
          ) : (
            <ul className="grid gap-x-8 border-t border-border sm:grid-cols-2">
              {filteredOccasions.map((occasion) => {
                const Icon = occasionIcons[occasion.name] ?? Calendar;
                return <ShortcutRow key={occasion.name} icon={<Icon size={20} />} title={occasion.name}
                  hint={occasion.examplePrompt} onClick={() => handleNavigate(occasion.examplePrompt)} />;
              })}
            </ul>
          )}
        </section>

        <section>
          <h2 className="mb-2 text-2xl font-bold">By recipient</h2>
          <ul className="border-t border-border">
            {recipientPresets.map((preset) => {
              const Icon = recipientIcons[preset.label] ?? User;
              return <ShortcutRow key={preset.label} icon={<Icon size={20} />} title={preset.label}
                hint={`"${preset.promptHint}"`} onClick={() => handleNavigate(preset.promptHint)} />;
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
