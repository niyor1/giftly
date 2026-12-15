import { GoogleGenerativeAI } from "@google/generative-ai";
import { hasShoppingKey, searchShopping } from "../lib/shopping.js";
import { extractJSON } from "../src/utils/helpers.js";

const SYSTEM_PROMPT =
  "You are a gift recommendation expert. Respond with ONLY a valid JSON array. " +
  "No markdown, no backticks, no explanation. Just raw JSON. Avoid generic " +
  "suggestions. Always stay within budget.\n\n" +
  "Do NOT suggest specific brand names or specific products. Instead suggest broad gift categories and ideas. For example:\n" +
  "- Instead of 'MEATER Plus Wireless Smart Meat Thermometer' say 'Smart Meat Thermometer'\n" +
  "- Instead of 'Leatherman Wave+ Multi-Tool' say 'Multi-Tool Set'\n" +
  "- Instead of 'Ember Temperature Control Smart Mug 2' say 'Temperature Control Smart Mug'\n\n" +
  "The ideaTitle should be a generic product type, not a brand or model name.\n" +
  "The searchQuery should be a short generic Google Shopping search term with no brand names.\n" +
  "Keep descriptions and reasons personalised to the recipient but keep product names generic.";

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

  const userMessage = `Generate exactly 1 gift idea for: ${query}. Budget: ${budgetRange}. The idea should be a specific product (not a broad category). Return a JSON array where each object has exactly these fields: ideaTitle, description, reason, emoji, category, searchQuery. The searchQuery field must be a short, specific Google Shopping search term for finding real products.`;

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-3.6-flash" });

  const geminiResult = await model.generateContent(`${SYSTEM_PROMPT}\n\n${userMessage}`);
  const idea = extractJSON(geminiResult.response.text())?.[0];
  const searchQuery = idea?.searchQuery || idea?.ideaTitle;
  if (typeof searchQuery !== "string" || !searchQuery.trim()) return res.json([]);

  const products = await searchShopping(searchQuery, { limit: 10 });
  return res.json(products);
}
