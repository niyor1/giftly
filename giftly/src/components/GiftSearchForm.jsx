import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shuffle, Search, Gift, X, Heart, Cake, ChevronDown } from "lucide-react";
import { QUERY_LIMIT, searchParams } from "../utils/search";
import BudgetField from "./BudgetField";

const morePresets = [
  { title: "Recipient", options: ["Mum", "Dad", "Partner", "Best Friend", "Boss", "Teacher", "Child", "Grandparent", "Nature lover"] },
  { title: "Occasion", options: ["Birthday", "Christmas", "Wedding", "Anniversary", "Valentine's Day", "Mother's Day", "Father's Day", "Graduation", "Housewarming", "Sympathy", "Secret Santa"] },
];

const examplePrompts = [
  "My sister, 28, loves yoga and sustainable living",
  "A colleague retiring after 40 years in engineering",
  "My best friend who collects vintage cameras",
  "My niece turning 7, obsessed with dinosaurs right now",
  "Someone who has everything and doesn't need anything practical",
  "My partner who just got into cooking Italian food",
  "A teacher who works at a primary school",
  "My grandad who loves gardening and the outdoors",
];

export default function GiftSearchForm({ occasion, recipient }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState(recipient ?? "");
  const [budget, setBudget] = useState(100);
  const input = useRef(null);
  const more = useRef(null);
  const isShortcut = Boolean(occasion || recipient);
  const prefix = occasion ? `${occasion} gift for ` : "";
  const limit = QUERY_LIMIT - prefix.length;

  const presetProps = text => {
    const next = query.trim() ? `${query.trimEnd().replace(/,$/, "")}, ${text}` : text;
    return {
      type: "button",
      disabled: query.toLowerCase().includes(text.toLowerCase()) || next.length > limit,
      onClick: () => {
        setQuery(next);
        more.current.open = false;
        input.current.focus();
      },
    };
  };

  const handleSubmit = event => {
    event.preventDefault();
    if (!query.trim()) return;
    navigate(`/results?${searchParams(prefix + query.trim(), budget)}`);
  };

  return (
    <form className={isShortcut ? "" : "discovery-card"} onSubmit={handleSubmit}>
      <label className="field-label" htmlFor="recipient">
        {occasion ? "Who are you buying for?" : "Tell us about them"}
      </label>
      <div className="recipient-field">
        <Search size={19} aria-hidden="true" />
        <textarea
          id="recipient" ref={input} maxLength={limit} value={query} rows={2}
          placeholder="My dad, who loves making coffee and trying new recipes…"
          aria-describedby="query-count" onChange={event => setQuery(event.target.value)}
        />
        {query && <button type="button" className="clear-query" aria-label="Clear search" onClick={() => {
          setQuery("");
          input.current.focus();
        }}><X size={16} /></button>}
        <span id="query-count">{query.length}/{limit}</span>
      </div>
      <div className="example-chips">
        {occasion ? (
          ["Mum", "Dad", "Friend"].map(text => <button key={text} {...presetProps(text)}>{text}</button>)
        ) : (
          <>
            <button {...presetProps("Birthday")}><Cake size={14} />Birthday</button>
            <button {...presetProps("For my partner")}><Heart size={14} />For my partner</button>
          </>
        )}
        <details className="more-prompts" ref={more}>
          <summary>More <ChevronDown size={13} /></summary>
          <div className="prompt-options">
            {morePresets.filter(group => !occasion || group.title === "Recipient").map(({ title, options }) => (
              <fieldset key={title}>
                <legend>{title}</legend>
                {options.map(option => <button key={option} {...presetProps(option)}>{option}</button>)}
              </fieldset>
            ))}
          </div>
        </details>
      </div>
      <div className="budget-field">
        <BudgetField value={budget} onChange={setBudget} />
      </div>
      <div className="search-actions">
        <button type="submit" className="action-primary" disabled={!query.trim()}><Gift size={18} />Find gifts</button>
        {!isShortcut && <button type="button" className="action-secondary" onClick={() => {
          setQuery(examplePrompts[Math.floor(Math.random() * examplePrompts.length)]);
          more.current.open = false;
          input.current.focus();
        }}><Shuffle size={17} />Try an example</button>}
      </div>
    </form>
  );
}
