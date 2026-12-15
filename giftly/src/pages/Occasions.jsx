import { useState } from "react";
import GiftSearchForm from "../components/GiftSearchForm";
import Dialog from "../components/Dialog";
import { Search, Cake, Heart, TreePine, Flower2, House, GraduationCap, HandHeart, Gift, Calendar, ArrowRight, Users, Baby, Handshake, Briefcase, Armchair, Headphones, PawPrint, User, X } from "lucide-react";
import { occasions, recipientPresets } from "../data/mockData";

// One seasonal starting point for each month, with year-round occasions between holidays.
const featuredOccasions = [
  "Birthday", "Valentine's Day", "Mother's Day", "Housewarming",
  "Wedding", "Father's Day", "Graduation", "Wedding",
  "Housewarming", "Anniversary", "Christmas", "Christmas",
];

const occasionIcons = {
  Birthday: Cake, Anniversary: Heart, Christmas: TreePine, "Valentine's Day": Heart,
  "Mother's Day": Flower2, "Father's Day": Gift, Wedding: HandHeart,
  Graduation: GraduationCap, Housewarming: House, "Memorial / Sympathy": Flower2,
};

const recipientIcons = {
  "Partner / Spouse": Heart, Parent: Users, Child: Baby, Friend: Handshake,
  "Coworker / Boss": Briefcase, Grandparent: Armchair, Teenager: Headphones, "Pet Lover": PawPrint,
};

// ─── Compact row, used for the full occasion and recipient lists ─────

function ShortcutRow({ icon, title, hint, onClick }) {
  return (
    <li className="border-b border-border">
      <button
        onClick={onClick}
        aria-label={title}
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
  const [shortcut, setShortcut] = useState(null);
  const [searchFilter, setSearchFilter] = useState("");
  const featured = featuredOccasions[new Date().getMonth()];
  const FeaturedIcon = occasionIcons[featured];
  const filteredOccasions = occasions.filter(item =>
    item.name.toLowerCase().includes(searchFilter.trim().toLowerCase())
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Page hero */}
      <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-4xl font-extrabold sm:text-5xl">Gifts by occasion</h1>
          <p className="mt-3 max-w-xl text-lg text-text-secondary">
            Choose an occasion or person, then add a few details and a budget.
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

      {!searchFilter && (
        <section className="mb-10 flex flex-col items-start gap-3 rounded-2xl border border-[#ded4fd] bg-primary-subtle p-5 md:flex-row md:items-center md:gap-5 md:px-6">
          <h2 className="flex items-center gap-2.5 text-2xl font-bold md:border-r md:border-secondary md:pr-5">
            <FeaturedIcon size={24} className="text-accent" aria-hidden="true" />{featured}
          </h2>
          <p className="text-text-secondary">Who are you buying for{featured === "Christmas" ? " this Christmas" : ""}?</p>
          <button className="action-primary px-5 md:ml-auto" onClick={() => setShortcut({ occasion: featured })}>
            Choose a recipient <ArrowRight size={16} />
          </button>
        </section>
      )}

      {shortcut && (
        <Dialog label="Personalise your search" onClose={() => setShortcut(null)}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">{shortcut.occasion ? `${shortcut.occasion} gifts` : `Gifts for ${shortcut.recipient}`}</h2>
            <button className="p-2" aria-label="Close" onClick={() => setShortcut(null)}><X size={20} /></button>
          </div>
          <GiftSearchForm {...shortcut} />
        </Dialog>
      )}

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
                  hint={occasion.hint} onClick={() => setShortcut({ occasion: occasion.name })} />;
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
                hint={`"${preset.promptHint}"`} onClick={() => setShortcut({ recipient: preset.recipient })} />;
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
