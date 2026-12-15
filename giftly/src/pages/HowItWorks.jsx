import { useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { searchParams } from "../utils/search";
import { ChevronDown, Search, Gift } from "lucide-react";

// ─── Step data ──────────────────────────────────────────────────────

const example = "My dad makes coffee every morning and loves camping";

const steps = [
  {
    title: "Describe them",
    description:
      "Who they are, what they're into and the occasion. A sentence or two is enough, and you can add a budget.",
  },
  {
    title: "Get ideas with real prices",
    description:
      "Giftly suggests gift ideas and finds matching products from UK shops, with current prices and links.",
  },
  {
    title: "Buy from the shop",
    description:
      "Click through to the retailer to buy. Not sure yet? Save it to a wishlist and come back later.",
  },
];

// ─── FAQ data ───────────────────────────────────────────────────────

const faqs = [
  {
    question: "How does Giftly work?",
    answer:
      "You describe who you're buying for: their interests, age, the occasion and your budget. An AI model (Google Gemini) suggests gift ideas, then Giftly looks each one up on Google Shopping so you see real products with current prices and links to UK shops.",
  },
  {
    question: "Is it free to use?",
    answer:
      "Yes. Searching, saving wishlists and sharing them cost nothing.",
  },
  {
    question: "How do affiliate links work?",
    answer:
      "Some shop links are affiliate links. If you buy through one, Giftly may earn a small commission from the retailer. You pay the same price either way, and it's how Giftly stays free.",
  },
  {
    question: "Can I save my gift ideas?",
    answer:
      "Yes. Tap the heart on any gift to save it to your wishlist. You can keep several named lists, such as \"Dad's birthday\" and \"Christmas 2026\". Lists are saved in this browser, so they'll still be here next time you visit on the same device.",
  },
  {
    question: "How do I share a wishlist?",
    answer:
      "On the Wishlist page, choose \"Share wishlist\" to copy a link. Anyone with the link can see the gifts on that list and open the shop pages.",
  },
  {
    question: "What occasions do you cover?",
    answer:
      "Any. The Occasions page has shortcuts for birthdays, Christmas, weddings, anniversaries and more, but you can describe any moment in your own words.",
  },
  {
    question: "Can I set a budget?",
    answer:
      "Yes. Pick a suggested amount or enter up to £500. Choose No limit to see all prices. You can also filter the gifts after searching.",
  },
  {
    question: "How do I get the best results?",
    answer:
      "Be specific. Hobbies, age, things they already own, gifts they loved or didn't: every detail helps. Mention the occasion too.",
  },
];

// ─── FAQ item ───────────────────────────────────────────────────────

function FAQItem({ question, answer }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-border">
      <h3>
        <button
          onClick={() => setOpen(!open)}
          className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-primary-hover"
          aria-expanded={open}
        >
          <span className="text-lg font-semibold">{question}</span>
          <ChevronDown
            size={20}
            aria-hidden="true"
            className={`flex-shrink-0 text-text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h3>

      <div aria-hidden={!open}
        className={`overflow-hidden transition-[max-height] duration-200 ${open ? "max-h-96" : "max-h-0"}`}
      >
        <p className="max-w-2xl pb-6 leading-relaxed text-text-secondary">{answer}</p>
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
    <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      {/* ── Intro ────────────────────────────────────────────── */}

      <section className="max-w-2xl">
        <h1 className="text-4xl font-extrabold sm:text-5xl">How Giftly works</h1>
        <div className="mt-6 rounded-2xl border border-secondary bg-primary-subtle p-5 sm:p-6">
          <h2 className="font-bold text-primary-hover">Example search</h2>
          <blockquote className="mt-2 font-display text-xl font-bold">“{example}.”</blockquote>
          <p className="mt-3 text-text-secondary">With a £30 budget, one idea is a portable coffee dripper. He can make his usual brew at the campsite without electricity.</p>
          <Link to={`/results?${searchParams(example, 30)}`} className="action-primary mt-4 px-5">
            <Search size={17} />Try this search
          </Link>
        </div>
      </section>

      {/* ── Steps (a real sequence, so they keep their numbers) ── */}

      <ol className="mt-12 grid gap-x-10 gap-y-8 border-t border-border pt-10 md:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title}>
            <span className="font-display text-4xl font-extrabold text-primary" aria-hidden="true">{i + 1}</span>
            <h2 className="mt-2 text-xl font-bold">{step.title}</h2>
            <p className="mt-2 leading-relaxed text-text-secondary">{step.description}</p>
          </li>
        ))}
      </ol>

      {/* ── FAQ ──────────────────────────────────────────────── */}

      <section className="mt-24 grid gap-8 lg:grid-cols-[1fr_2fr]">
        <h2 className="text-3xl font-extrabold">Questions</h2>
        <div className="border-t border-border">
          {faqs.map((faq) => (
            <FAQItem key={faq.question} {...faq} />
          ))}
        </div>
      </section>

      {/* ── Try it ───────────────────────────────────────────── */}

      <section className="mt-24 mb-8 border-t border-border pt-12">
        <h2 className="text-3xl font-extrabold">Who are you buying for?</h2>
        <p className="mt-2 text-lg text-text-secondary">Start with a sentence about them.</p>

        <form onSubmit={handleSearch} className="mt-6 w-full max-w-xl">
          <div className="flex items-stretch rounded-xl border border-border bg-surface focus-within:border-primary-hover">
            <div className="pointer-events-none flex items-center pl-4">
              <Search size={20} className="text-text-muted" aria-hidden="true" />
            </div>
            <input
              type="text"
              aria-label="Who are you shopping for?"
              placeholder="e.g. My dad, 60, loves fishing, budget £50"
              className="min-w-0 flex-1 border-0 bg-transparent px-3 py-4 text-base text-text placeholder-text-muted outline-none"
            />
            <button
              type="submit"
              className="flex items-center gap-2 rounded-r-xl bg-primary-hover px-5 py-3 text-base font-bold text-white transition-colors hover:bg-text"
            >
              <Gift size={17} aria-hidden="true" />
              Find gifts
            </button>
          </div>
        </form>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="text-text-secondary">Or try:</span>
          {["Birthday", "Christmas", "Anniversary", "Valentine's Day"].map((occasion) => (
            <button
              type="button"
              key={occasion}
              onClick={() => {
                const params = new URLSearchParams({ q: `gift ideas for ${occasion.toLowerCase()}` });
                navigate(`/results?${params.toString()}`);
              }}
              className="rounded-lg border border-border bg-surface px-3 py-1.5 font-semibold text-text-secondary transition-colors hover:bg-primary-subtle hover:text-primary-hover"
            >
              {occasion}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
