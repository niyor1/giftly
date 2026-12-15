// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import popularGifts from "../../../api/popular-gifts.js";
import recommendations from "../../../api/recommendations.js";

const generateContent = vi.hoisted(() => vi.fn());
vi.mock("@google/generative-ai", () => ({
  GoogleGenerativeAI: class {
    getGenerativeModel() {
      return { generateContent };
    }
  },
}));

const request = { method: "POST", body: { query: "coffee lover", budgetRange: "£0 – £50" } };

function response() {
  return { status: vi.fn().mockReturnThis(), json: vi.fn() };
}

beforeEach(() => {
  vi.stubEnv("GEMINI_API_KEY", "test-gemini");
  vi.stubEnv("SERPAPI_KEY", "test-serpapi");
  vi.stubGlobal("fetch", vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

describe("popular gifts", () => {
  it("requests UK shopping results and returns up to six safe product links", async () => {
    const rows = [
      { title: "Mug", source: "Shop", price: "£5", img_url: "photo", product_link: "https://shop.example" },
      { link: "javascript:alert(1)" },
      ...Array(6).fill({}),
    ];
    fetch.mockResolvedValue(Response.json({ shopping_results: rows }));
    const res = response();
    await popularGifts({ method: "GET" }, res);

    const url = new URL(fetch.mock.calls[0][0]);
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      engine: "google_shopping", q: "popular gifts uk", gl: "uk", hl: "en",
    });
    const [products] = res.json.mock.calls[0];
    expect(products).toHaveLength(6);
    expect(products[0]).toEqual({
      title: "Mug", retailer: "Shop", price: "£5", thumbnail: "photo", productLink: "https://shop.example/",
    });
    expect(products[1]).toMatchObject({ title: "Popular gift", productLink: null });
  });

  it.each([
    new Response(null, { status: 503 }),
    new Response("invalid JSON"),
    Response.json({ shopping_results: {} }),
  ])("returns an empty list for an unusable shopping response (%#)", async (upstream) => {
    fetch.mockResolvedValue(upstream);
    const res = response();
    await popularGifts({ method: "GET" }, res);
    expect(res.json.mock.calls[0][0]).toEqual([]);
  });
});

describe("recommendations", () => {
  it("uses the model's search phrase and returns up to ten products", async () => {
    generateContent.mockResolvedValue({
      response: { text: () => '```json\n[{"searchQuery":"coffee grinder"}]\n```' },
    });
    fetch.mockResolvedValue(Response.json({ shopping_results: Array(12).fill({ price: "£25" }) }));
    const res = response();
    await recommendations(request, res);

    expect(new URL(fetch.mock.calls[0][0]).searchParams.get("q")).toBe("coffee grinder");
    const [products] = res.json.mock.calls[0];
    expect(products).toHaveLength(10);
    expect(products[0]).toMatchObject({ title: "coffee grinder", price: "£25" });
  });

  it("uses a matching feature explanation and falls back to the idea's reason", async () => {
    const idea = {
      searchQuery: "coffee dripper",
      reason: "For his morning brew.",
      variants: [{ keyword: "portable", reason: "He can take it camping." }],
    };
    generateContent.mockResolvedValue({ response: { text: () => JSON.stringify([idea]) } });
    fetch.mockResolvedValue(Response.json({ shopping_results: [
      { title: "Portable dripper" }, { title: "Ceramic dripper" },
    ] }));
    const res = response();
    await recommendations(request, res);
    const [products] = res.json.mock.calls[0];
    expect(products.map(product => product.reason)).toEqual(["He can take it camping.", "For his morning brew."]);
    expect(generateContent).toHaveBeenCalledTimes(1);
  });

  it.each(["GEMINI_API_KEY", "SERPAPI_KEY"])("skips external calls without %s", async (key) => {
    vi.stubEnv(key, "");
    const res = response();
    await recommendations(request, res);
    expect(res.json).toHaveBeenCalledWith([]);
    expect(generateContent).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("rejects a missing request body before calling the model", async () => {
    const res = response();
    await recommendations({ method: "POST" }, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(generateContent).not.toHaveBeenCalled();
  });

  it("skips shopping when the model returns no usable search term", async () => {
    generateContent.mockResolvedValue({ response: { text: () => "[{}]" } });
    const res = response();
    await recommendations(request, res);
    expect(res.json).toHaveBeenCalledWith([]);
    expect(fetch).not.toHaveBeenCalled();
  });
});
