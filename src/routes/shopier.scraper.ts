import { Router } from "express";
import axios from "axios";
import * as cheerio from "cheerio";

export const shopierScraperRouter = Router();

shopierScraperRouter.get("/fetch", async (req, res) => {
  try {
    const { shopName } = req.query;

    if (!shopName) {
      return res.status(400).json({ error: "shopName gerekli" });
    }

    const url = `https://shopier.com/ShowProduct/?shop=${shopName}`;

    const response = await axios.get(url);
    const $ = cheerio.load(response.data);

    const products: any[] = [];

    $(".product-box").each((i, el) => {
      const title = $(el).find(".product-title").text().trim();
      const price = $(el).find(".product-price").text().trim();
      const img = $(el).find("img").attr("src");

      products.push({
        title,
        price,
        img,
      });
    });

    return res.json({ success: true, products });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Shopier scrape hatası" });
  }
});
