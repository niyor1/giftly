export const MAX_BUDGET = 500;
export const QUERY_LIMIT = 280;

// An omitted budget means no limit. Zero and £500 are both valid caps.
export function readBudget(value) {
  if (!value?.trim()) return null;
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return Math.min(Math.round(amount * 100) / 100, MAX_BUDGET);
}

export function searchParams(query, budget) {
  const params = new URLSearchParams({ q: query.trim().slice(0, QUERY_LIMIT) });
  if (budget != null) params.set("budget", String(Number(budget)));
  return params;
}

export function formatBudget(budget) {
  return budget == null ? "No limit" : `Up to £${budget}`;
}
