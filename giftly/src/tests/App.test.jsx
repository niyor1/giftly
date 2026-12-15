import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";

beforeEach(() => {
  vi.stubGlobal("scrollTo", vi.fn());
  // jsdom has a dialog element but no native modal implementation.
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
});

afterEach(() => {
  delete HTMLDialogElement.prototype.showModal;
  delete HTMLDialogElement.prototype.close;
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
  localStorage.clear();
  sessionStorage.clear();
});

it("carries a search and budget through to results and saves a product across routes", async () => {
  const user = userEvent.setup();
  vi.stubGlobal("fetch", vi.fn()
    .mockResolvedValueOnce(Response.json([]))
    .mockResolvedValueOnce(Response.json([
      { title: "Coffee dripper", price: "£25.99" },
      { title: "Espresso machine", price: "£100.01" },
    ])));

  render(<App />);
  await user.type(screen.getByRole("textbox", { name: /tell us about them/i }), "Mum & Dad");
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

it("keeps a £500 cap distinct from an uncapped search and applies filters locally", async () => {
  const user = userEvent.setup();
  const products = [
    { title: "At the cap", price: "£500" },
    { title: "Above the cap", price: "£500.01" },
  ];
  vi.stubGlobal("fetch", vi.fn(async url => Response.json(url === "/api/popular-gifts" ? [] : products)));
  render(<App />);
  await user.type(screen.getByRole("textbox"), "Dad");
  const amount = screen.getByRole("spinbutton", { name: "Maximum spend in pounds" });
  await user.clear(amount);
  await user.type(amount, "500");
  await user.click(screen.getByRole("button", { name: "Find gifts" }));
  expect(await screen.findByText("At the cap")).toBeInTheDocument();
  expect(screen.queryByText("Above the cap")).not.toBeInTheDocument();
  expect(JSON.parse(fetch.mock.lastCall[1].body).budgetRange).toBe("£0 – £500");

  await user.click(screen.getByRole("button", { name: /Filters, Up to £500/ }));
  await user.click(screen.getByRole("button", { name: "No limit" }));
  await user.click(screen.getByRole("button", { name: "Apply filters" }));
  expect(screen.getByText("Above the cap")).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledTimes(2);

  await user.click(screen.getByRole("button", { name: "Search" }));
  expect(JSON.parse(fetch.mock.lastCall[1].body).budgetRange).toBe("No strict budget");
  expect(new URLSearchParams(window.location.search).has("budget")).toBe(false);
});

it("collects the recipient and budget before running an occasion search", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "/occasions");
  vi.stubGlobal("fetch", vi.fn(async () => Response.json([])));
  render(<App />);
  await user.click(screen.getByRole("button", { name: "Christmas" }));
  expect(fetch).not.toHaveBeenCalled();
  const form = within(screen.getByRole("dialog"));
  await user.type(form.getByRole("textbox"), "my sister who loves coffee");
  await user.click(form.getByRole("button", { name: "£25" }));
  await user.click(form.getByRole("button", { name: "Find gifts" }));
  expect(JSON.parse(fetch.mock.lastCall[1].body)).toEqual({
    query: "Christmas gift for my sister who loves coffee", budgetRange: "£0 – £25",
  });
});

it("shows a reason, tracks opened gifts and clears history without clearing the wishlist", async () => {
  const user = userEvent.setup();
  const gift = {
    title: "Dripper", price: "£20", productLink: "https://shop.example/dripper",
    reason: "He can brew a fresh cup at the campsite.",
  };
  window.history.replaceState(null, "", "/results?q=camping&budget=30");
  vi.stubGlobal("fetch", vi.fn(async url => Response.json(url === "/api/popular-gifts" ? [] : [gift])));
  render(<App />);
  await user.click(await screen.findByText("Why it fits"));
  expect(screen.getByText(gift.reason)).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Add to wishlist" }));
  await user.click(screen.getByRole("link", { name: "View gift" }));
  const nav = within(screen.getByRole("navigation", { name: "Main navigation" }));
  await user.click(nav.getByText("Home"));
  expect(screen.getByRole("link", { name: /camping/ })).toHaveAttribute("href", "/results?q=camping&budget=30");
  expect(screen.getByText("Recently viewed")).toBeInTheDocument();
  await user.click(screen.getByText("Clear history"));
  expect(screen.queryByText("Recently viewed")).not.toBeInTheDocument();
  expect(screen.queryByText("Recent searches")).not.toBeInTheDocument();
  await user.click(nav.getByText("Wishlists"));
  expect(screen.getByText("Dripper")).toBeInTheDocument();
  expect(screen.queryByText("Clear all")).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "List options" }));
  await user.click(screen.getByText("Clear all"));
  await user.click(screen.getByText("Cancel"));
  expect(screen.getByText("Dripper")).toBeInTheDocument();
});
