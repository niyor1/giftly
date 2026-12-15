const KEY = "giftly_recent";

export function readRecent() {
  try {
    const data = JSON.parse(sessionStorage.getItem(KEY));
    if (Array.isArray(data?.searches) && Array.isArray(data?.gifts)) {
      return {
        searches: data.searches.filter(item => typeof item?.query === "string" && (item.budget == null || Number.isFinite(item.budget))),
        gifts: data.gifts.filter(item => typeof item?.title === "string" && typeof item.productLink === "string"),
      };
    }
  } catch {
    // Storage can be unavailable in private browsing.
  }
  return { searches: [], gifts: [] };
}

function saveRecent(data) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Saving history is optional. Never interrupt a search or retailer visit.
  }
}

export function rememberSearch(query, budget) {
  const data = readRecent();
  const previous = data.searches.filter(item => item.query !== query || item.budget !== budget);
  data.searches = [{ query, budget }, ...previous].slice(0, 5);
  saveRecent(data);
}

export function rememberGift(gift, productLink) {
  const data = readRecent();
  const { title, price, retailer, thumbnail, imageUrl, priceRange } = gift;
  const previous = data.gifts.filter(item => item.productLink !== productLink);
  data.gifts = [{ title, price, retailer, thumbnail, imageUrl, priceRange, productLink }, ...previous].slice(0, 6);
  saveRecent(data);
}

export function clearRecent() {
  sessionStorage.removeItem(KEY);
}
