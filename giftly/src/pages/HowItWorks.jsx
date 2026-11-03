import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Search,
  Gift,
} from "lucide-react";

// ─── Step data ──────────────────────────────────────────────────────

const steps = [
  {
    emoji: "✍️",
    title: "Describe your recipient",
    description:
      "Tell us who you're buying for — their interests, age, style, and the occasion. The more detail, the better the results.",
  },
  {
    emoji: "🎁",
    title: "Get personalised ideas",
    description:
      "We curate a list of unique gifts tailored to your recipient. Browse, save, and compare your favourites.",
  },
  {
    emoji: "🛒",
    title: "Buy with one click",
    description:
      "Found the perfect gift? Click through to purchase directly from trusted retailers. No middleman, no extra fees.",
  },
];

// ─── FAQ data ───────────────────────────────────────────────────────

const faqs = [
  {
    question: "How does Giftly work?",
    answer:
      "Giftly uses a combination of AI and hand-curated gift data to suggest the perfect presents for anyone, any occasion. Simply describe who you're buying for — their interests, age, style, and budget — and we'll generate a list of personalised gift ideas with direct links to purchase.",
  },
  {
    question: "Is it free to use?",
    answer:
      "Yes! Giftly is completely free. There's no cost to search for gifts, save wishlists, or share your curated lists with others. We never charge you anything for using our service.",
  },
  {
    question: "How do affiliate links work?",
    answer:
      "When you click through to purchase a gift, you'll be redirected to our retail partners' websites. If you make a purchase, we may earn a small commission at no extra cost to you. This is how we keep Giftly free and running. We only recommend products we genuinely think are great.",
  },
  {
    question: "Can I save my gift ideas?",
    answer:
      "Absolutely! Tap the heart icon on any gift card to save it to your wishlist. You can create multiple named wishlists (e.g. \"Dad's Birthday\", \"Christmas 2026\") and organise gifts across them. Your saved items persist in your browser, so they'll be there when you come back.",
  },
  {
    question: "How do I share a wishlist?",
    answer:
      "On your Wishlist page, click the \"Share wishlist\" button to copy a link to your clipboard. Anyone with that link can see all the items on your list and click through to purchase. It's perfect for birthdays, weddings, holidays, or just telling people what you'd love!",
  },
  {
    question: "What occasions do you cover?",
    answer:
      "Giftly covers all major occasions — birthdays, Christmas, Valentine's Day, Mother's Day, Father's Day, anniversaries, weddings, graduations, housewarmings, retirements, and more. But our search is flexible enough for any moment: just describe the person and we'll find something special.",
  },
  {
    question: "Can I set a budget?",
    answer:
      "Yes! Use the budget slider on the home page or results page to filter gifts within your price range. You can also include your budget directly in the search description (e.g. \"my sister, 28, loves yoga, budget £60\"). We'll show you options both below and just above your target.",
  },
  {
    question: "How do I get the best results?",
    answer:
      "Be specific! The more details you share about the recipient — their hobbies, favourite colours, age, style preferences, past gifts they've loved or hated — the more accurate and personalised your results will be. Don't forget to mention your budget and the occasion for even better matches.",
  },
];

// ─── Step Card component ──────────────────────────────────────────

function StepCard({ emoji, stepNumber, title, description }) {
  return (
    <div className="group relative flex flex-col items-center rounded-2xl border border-border bg-surface p-10 text-center transition-all duration-300 hover:border-primary/40">
      {/* Smaller icon treatment — no giant container */}
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-xl bg-primary-subtle text-3xl">
        {emoji}
      </div>

      {/* Step number (kept — legitimate sequence) */}
      <div className="absolute left-6 top-6 flex h-8 w-8 items-center justify-center rounded-full bg-accent/10 text-sm font-bold text-accent">
        {stepNumber}
      </div>

      {/* Title */}
      <h3 className="mb-3 text-xl font-bold text-text group-hover:text-primary transition-colors">
        {title}
      </h3>

      {/* Description */}
      <p className="max-w-sm text-sm leading-relaxed text-text-secondary">
        {description}
      </p>
    </div>
  );
}

function FAQItem({ question, answer }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-border last:border-b-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-5 text-left transition-colors hover:text-primary"
        aria-expanded={open}
      >
        <span className="text-base font-semibold text-text">{question}</span>
        <ChevronDown
          size={20}
          className={`flex-shrink-0 text-text-muted transition-transform duration-300 ${
            open ? "rotate-180 text-primary" : ""
          }`}
        />
      </button>

      {/* Animated panel */}
      <div
        className={`overflow-hidden transition-all duration-300 ${
          open ? "max-h-96 pb-5" : "max-h-0"
        }`}
      >
        <p className="text-sm leading-relaxed text-text-secondary">{answer}</p>
      </div>
    </div>
  );
}

// ─── Page ───────────────────────────────────────────────────────────

export default function HowItWorks() {
  const navigate = useNavigate();

  const handleSearch = useCallback(
    (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const input = form.querySelector("input");
      if (!input?.value.trim()) return;
      const params = new URLSearchParams({ q: input.value });
      navigate(`/results?${params.toString()}`);
    },
    [navigate],
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* ── Hero ─────────────────────────────────────────────── */}

      <section className="mb-20 text-center">
        {/* No icon-in-rounded-square above heading — removed AI design tell */}
        <h1 className="text-4xl font-extrabold tracking-tight text-text sm:text-5xl lg:text-6xl">
          Find the perfect gift{" "}
          <span className="text-primary">in seconds</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-text-secondary">
          We curate personalised gift ideas for anyone, any occasion. Just describe who you're buying for — we'll find something great.
        </p>
      </section>

      {/* ── 3 Steps ──────────────────────────────────────────── */}

      <section className="mb-28">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-8">
          {steps.map((step, i) => (
            <StepCard
              key={step.title}
              emoji={step.emoji}
              stepNumber={i + 1}
              title={step.title}
              description={step.description}
            />
          ))}
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────── */}

      <section className="mb-28">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-lg text-text-secondary">
            Everything you need to know about Giftly.
          </p>
        </div>

        <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-surface px-6 py-4">
          {faqs.map((faq) => (
            <FAQItem key={faq.question} {...faq} />
          ))}
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}

      <section className="mb-16">
        {/* Flattened — no gradient background, no glow circles (removed AI design tells #5, #9) */}
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border bg-surface px-4 py-10 sm:px-16 sm:py-16 text-center">
          <div className="relative">
            <Gift size={40} className="mx-auto mb-5 text-primary" />
            <h2 className="text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
              Ready to find the perfect gift?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-lg text-text-secondary">
              Start by describing who you're buying for.
            </p>

            {/* Inline search bar — solid background instead of glass */}
            <form
              onSubmit={handleSearch}
              className="mx-auto mt-8 w-full max-w-lg"
            >
              <div className="flex items-stretch rounded-xl border border-border bg-surface focus-within:border-primary/40 transition-all">
                <div className="flex items-center pl-4 sm:pl-5 pointer-events-none">
                  <Search size={20} className="text-text-muted" />
                </div>
                <input
                  type="text"
                  placeholder="e.g. My dad, 60, loves fishing, budget £50"
                  className="flex-1 min-w-0 rounded-xl border-0 bg-transparent py-4 px-4 sm:px-5 text-base text-text placeholder-text-muted outline-none"
                />
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-r-xl bg-primary px-4 sm:px-6 py-3 sm:py-4 text-xs sm:text-sm font-bold text-bg shadow-lg shadow-primary/20 transition-all hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Gift size={16} />
                  Find gifts
                </button>
              </div>
            </form>

            {/* Quick links */}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {["Birthday", "Christmas", "Anniversary", "Valentine's Day"].map(
                (occasion) => (
                  <button
                    type="button"
                    key={occasion}
                    onClick={() => {
                      const params = new URLSearchParams({
                        q: `gift ideas for ${occasion.toLowerCase()}`,
                      });
                      navigate(`/results?${params.toString()}`);
                    }}
                    className="rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-text-muted transition-all hover:border-primary/40 hover:bg-primary-subtle hover:text-primary"
                  >
                    {occasion}
                  </button>
                ),
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
