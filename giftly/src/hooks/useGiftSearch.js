import { useState, useCallback, useEffect, useRef } from "react";
import { rememberSearch } from "../utils/recent";
import { QUERY_LIMIT } from "../utils/search";

const API_URL = "/api/recommendations";

// ─── Hook ───────────────────────────────────────────────────────────

export default function useGiftSearch() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const isDoneRef = useRef(false);
  const abortRef = useRef(null);

  const search = useCallback(
    async (query, budget) => {
      abortRef.current?.abort();
      if (!query.trim()) {
        setLoading(false);
        setError("Please enter a search query.");
        return;
      }

      // Validate input length to reduce prompt injection surface
      if (query.trim().length < 3) {
        setLoading(false);
        setError("Please enter a more detailed description (at least 3 characters).");
        return;
      }
      const safeQuery = query.trim().slice(0, QUERY_LIMIT);

      setLoading(true);
      isDoneRef.current = false;
      setError(null);
      setResults([]);

      const budgetRange = budget == null ? "No strict budget" : `£0 – £${budget}`;

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: safeQuery, budgetRange }),
          signal: controller.signal,
        });

        if (!res.ok) throw new Error(`API returned ${res.status}: ${res.statusText}`);

        const products = await res.json();
        if (controller.signal.aborted) return;
        if (!Array.isArray(products)) throw new Error("Invalid recommendation response");
        rememberSearch(safeQuery, budget);
        setResults(products);
        isDoneRef.current = true;
        setLoading(false);
      } catch (err) {
        if (controller.signal.aborted || err.name === "AbortError") return;
        setError("Cannot connect to the gift recommendation service. Please try again later.");
        isDoneRef.current = true;
        setLoading(false);
      }
    },
    [],
  );

  // Cleanup on unmount — abort any in-flight request
  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  return { results, loading, error, isDone: isDoneRef, search };
}
