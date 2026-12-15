import { GoogleGenerativeAI } from "@google/generative-ai";
import { hasShoppingKey, searchShopping } from "../lib/shopping.js";
import { extractJSON } from "../src/utils/helpers.js";

const SYSTEM_PROMPT = `Suggest one specific type of gift that suits the recipient and budget.
Use UK English and avoid brand names or model numbers. Return only a JSON array with one object:
- ideaTitle: a product type such as "Coffee dripper".
- searchQuery: a short Google Shopping phrase for that type of gift.
- reason: one sentence of up to 18 words connecting the gift to the recipient's interests.
- variants: up to three objects with a keyword and reason. Use a likely product title keyword such as "portable"
  and explain why that feature suits the recipient in up to 18 words.
Use only the recipient details given. Avoid claims about prices, retailers or unverified product features.`;

function reasonFor(idea, title) {
  const words = text => String(text).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const titleWords = words(title);
  const match = Array.isArray(idea.variants) && idea.variants.find(variant =>
    typeof variant?.keyword === "string" && variant.keyword.trim() &&
    typeof variant.reason === "string" && variant.reason.trim() &&
    words(variant.keyword).length > 0 && words(variant.keyword).every(word => titleWords.includes(word))
  );
  const reason = match?.reason || idea.reason;
  return typeof reason === "string" ? reason.trim().slice(0, 200) : "";
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { query, budgetRange } = req.body ?? {};

  if (!query || !budgetRange) {
    return res.status(400).json({ error: "Missing query or budgetRange" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_key_here" || !hasShoppingKey()) {
    return res.json([]);
  }

  const userMessage = JSON.stringify({ query, budgetRange });
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-3.6-flash" });

  const geminiResult = await model.generateContent(`${SYSTEM_PROMPT}\n\n${userMessage}`);
  const idea = extractJSON(geminiResult.response.text())?.[0];
  const searchQuery = idea?.searchQuery || idea?.ideaTitle;
  if (typeof searchQuery !== "string" || !searchQuery.trim()) return res.json([]);

  const products = await searchShopping(searchQuery, { limit: 10 });
  return res.json(products.map(product => {
    const reason = reasonFor(idea, product.title);
    return reason ? { ...product, reason } : product;
  }));
}
