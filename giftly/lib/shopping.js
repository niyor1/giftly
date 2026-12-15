import { sanitizeUrl } from "../src/utils/helpers.js";

export function hasShoppingKey() {
  const key = process.env.SERPAPI_KEY;
  return Boolean(key && key !== "your_serpapi_key_here");
}

export async function searchShopping(query, { limit, fallbackTitle = query }) {
  if (!hasShoppingKey()) return [];

  const url = new URL("https://serpapi.com/search.json");
  url.search = new URLSearchParams({
    engine: "google_shopping",
    q: query,
    gl: "uk",
    hl: "en",
    api_key: process.env.SERPAPI_KEY,
  });

  let data;
  try {
    const response = await fetch(url.href);
    if (!response.ok) return [];
    data = await response.json();
  } catch {
    return [];
  }

  if (!Array.isArray(data?.shopping_results)) return [];
  const products = data.shopping_results.filter((item) => item && typeof item === "object");
  return products.slice(0, limit).map((product) => ({
    title: product.title || fallbackTitle,
    price: product.price || null,
    thumbnail: product.thumbnail || product.img_url || null,
    productLink: sanitizeUrl(product.link || product.product_link, null),
    retailer: product.source || null,
  }));
}
