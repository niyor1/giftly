import { afterEach, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
  localStorage.clear();
});

it("carries a search and budget through to results and saves a product across routes", async () => {
  const user = userEvent.setup();
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("fetch", vi.fn()
    .mockResolvedValueOnce(Response.json([]))
    .mockResolvedValueOnce(Response.json([
      { title: "Coffee dripper", price: "£25.99" },
      { title: "Espresso machine", price: "£100.01" },
    ])));

  render(<App />);
  await user.type(screen.getByRole("textbox", { name: /who are you shopping for/i }), "Mum & Dad");
  await user.click(screen.getByRole("button", { name: "Find gifts" }));

  expect(await screen.findByText("Coffee dripper")).toBeInTheDocument();
  expect(screen.queryByText("Espresso machine")).not.toBeInTheDocument();
  expect(window.location.pathname).toBe("/results");
  const [url, options] = fetch.mock.calls[1];
  expect(url).toBe("/api/recommendations");
  expect(JSON.parse(options.body)).toEqual({ query: "Mum & Dad", budgetRange: "£0 – £100" });

  await user.click(screen.getByRole("button", { name: "Add to wishlist" }));
  const nav = screen.getByRole("navigation", { name: "Main navigation" });
  await user.click(within(nav).getByRole("link", { name: "Wishlists" }));
  expect(await screen.findByRole("heading", { name: "Your wishlist" })).toBeInTheDocument();
  expect(screen.getByText("Coffee dripper")).toBeInTheDocument();
});
