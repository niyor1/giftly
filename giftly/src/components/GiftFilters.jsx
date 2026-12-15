import { useState } from "react";
import { X } from "lucide-react";
import BudgetField from "./BudgetField";
import Dialog from "./Dialog";

export default function GiftFilters({ filters, products, onApply, onClose }) {
  const [budget, setBudget] = useState(filters.budget);
  const [categories, setCategories] = useState(filters.categories);
  const [occasion, setOccasion] = useState(filters.occasion);
  const options = key => [...new Set(products.map(item => item[key]).filter(Boolean))];
  const availableCategories = options("category");
  const availableOccasions = options("occasion");

  return (
    <Dialog label="Gift filters" onClose={onClose}>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Gift filters</h2>
        <button aria-label="Close filters" onClick={onClose} className="p-2"><X size={20} /></button>
      </div>
      <form className="space-y-5" onSubmit={event => {
        event.preventDefault();
        onApply({ budget: budget == null ? null : Number(budget), categories, occasion });
      }}>
        <BudgetField value={budget} onChange={setBudget} />
        {availableCategories.length > 0 && (
          <fieldset>
            <legend className="mb-1 font-bold">Category</legend>
            {availableCategories.map(category => (
              <label key={category} className="flex items-center gap-2 py-1">
                <input type="checkbox" checked={categories.includes(category)}
                  onChange={event => setCategories(event.target.checked
                    ? [...categories, category]
                    : categories.filter(item => item !== category))} />
                {category}
              </label>
            ))}
          </fieldset>
        )}
        {availableOccasions.length > 0 && (
          <label className="block font-bold">
            Occasion
            <select value={occasion} onChange={event => setOccasion(event.target.value)}
              className="mt-2 block w-full rounded-lg border border-border p-2 font-normal">
              <option value="">All occasions</option>
              {availableOccasions.map(name => <option key={name} value={name}>{name.replaceAll("-", " ")}</option>)}
            </select>
          </label>
        )}
        <div className="flex items-center justify-between gap-3">
          <button type="button" className="font-semibold text-primary-hover hover:underline"
            onClick={() => { setBudget(null); setCategories([]); setOccasion(""); }}>
            Clear filters
          </button>
          <button type="submit" className="action-primary px-4">Apply filters</button>
        </div>
      </form>
    </Dialog>
  );
}
