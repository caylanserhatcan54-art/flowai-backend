import { Router } from "express";
import { getTrendyolProducts } from "../services/trendyolService";
import { db } from "../config/firebase";

export const trendyolRouter = Router();

trendyolRouter.get("/products", async (req, res) => {
  try {
    const { shopId } = req.query;

    if (!shopId) {
      return res.status(400).json({ ok: false, error: "shopId missing" });
    }

    const shopRef = db.collection("shops").doc(shopId as string);
    const shopSnap = await shopRef.get();

    if (!shopSnap.exists) {
      return res.status(404).json({ ok: false, error: "shop not found" });
    }

    const shop = shopSnap.data();
    const { supplierId, apiKey, apiSecret } = shop.trendyol;

    const result = await getTrendyolProducts({
      supplierId,
      apiKey,
      apiSecret
    });

    res.json(result);

  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});
