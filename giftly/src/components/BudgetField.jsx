import { Wallet } from "lucide-react";
import { MAX_BUDGET } from "../utils/search";

export default function BudgetField({ value, onChange }) {
  return (
    <div>
      <label className="flex items-center justify-between gap-2">
        <span className="field-label inline-flex items-center gap-2">
          <Wallet size={17} aria-hidden="true" />Maximum spend
        </span>
        <span className="budget-input">
          <span aria-hidden="true">£</span>
          <input
            type="number" inputMode="decimal" min="0" max={MAX_BUDGET} step="0.01"
            aria-label="Maximum spend in pounds" placeholder="Any"
            value={value ?? ""} required={value !== null}
            onChange={event => onChange(event.target.value)}
          />
        </span>
      </label>
      <div className="budget-options">
        {[25, 50, 100, null].map(amount => (
          <button
            key={amount ?? "none"} type="button"
            aria-pressed={amount === null ? value === null : Number(value) === amount}
            onClick={() => onChange(amount)}
          >
            {amount === null ? "No limit" : `£${amount}`}
          </button>
        ))}
      </div>
    </div>
  );
}
