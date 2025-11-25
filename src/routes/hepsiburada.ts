import { Router } from "express";
import axios from "axios";

export const hepsiburadaRouter = Router();

hepsiburadaRouter.post("/scan", async (req, res) => {
  const { url } = req.body;

  try {
    if (!url) {
      return res.json({ error: "url missing" });
    }

    // mağaza slug'ı yakala
    // https://www.hepsiburada.com/mmetalic → mmetalic
    const slug = url.replace("https://www.hepsiburada.com/", "").trim();

    const apiUrl = `https://www.hepsiburada.com/api/v1/pages/${slug}?page=1`;

    const response = await axios.get(apiUrl, {
      headers: { "User-Agent": "Mozilla/5.0" }
    });

    const products = response.data?.page?.products || [];

    const mapped = products.map((p: any) => ({
      title: p.name,
      price: p.price?.value?.toString() || "",
      link: "https://www.hepsiburada.com" + p.url,
      image: p.imageUrl
    }));

    return res.json({
      ok: true,
      count: mapped.length,
      sample: mapped.slice(0, 5)
    });

  } catch (err: any) {
    return res.json({
      error: "scraper_failed",
      details: err.message
    });
  }
});
