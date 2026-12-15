import { searchShopping } from "../lib/shopping.js";

export default async function handler(req, res) {
  // CORS headers for browser requests
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (req.method === "OPTIONS") {
    return res.status(200).json({}, corsHeaders);
  }

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" }, corsHeaders);
  }

  const products = await searchShopping("popular gifts uk", {
    limit: 6,
    fallbackTitle: "Popular gift",
  });
  return res.json(products, corsHeaders);
}
