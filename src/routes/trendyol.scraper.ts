import axios from "axios";
import { Router } from "express";
import { db } from "../services/firebase";

const router = Router();

// Trendyol mağaza scraper
router.post("/scrape/trendyol", async (req, res) => {
  try {
    const { shop_id, url } = req.body;

    if (!shop_id || !url) {
      return res.status(400).json({ error: "shop_id and url required" });
    }

    // 1) Merchant ID çek
    const html = (await axios.get(url)).data;
    const merchantId = html.match(/"merchantId":(\d+)/)?.[1];

    if (!merchantId) {
      return res.status(400).json({ error: "merchantId not found" });
    }

    // 2) Ürün listesi çek (public API)
    const listApi = `https://publicmdc.trendyol.com/discovery-web-searchgw-service/v2/api/infinite-scroll/sr?q=&mid=${merchantId}&os=1`;
    const listRes = (await axios.get(listApi)).data;

    const products = listRes.result.products;

    // 3) Her ürün için detay çek
    for (const p of products) {
      const productUrl = `https://www.trendyol.com${p.url}`;
      const productHtml = (await axios.get(productUrl)).data;

      const description = productHtml.match(/"description":"(.*?)"/)?.[1] || "";
      const images = p.images.map(i => i.url);

      await db
        .collection("shops")
        .doc(shop_id)
        .collection("products")
        .doc(p.id.toString())
        .set({
          name: p.name,
          price: p.price?.currentPrice,
          description,
          images,
          productUrl,
          trendyol_product_id: p.id,
          createdAt: new Date()
        });
    }

    return res.json({
      success: true,
      count: products.length,
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "scraper failed", details: err.message });
  }
});

export default router;
