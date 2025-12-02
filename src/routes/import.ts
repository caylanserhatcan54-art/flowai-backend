import { Router } from "express";
import { db } from "../config/firebase-admin";

export const importRouter = Router();

/**
 * Ürün ekleme endpoint
 * POST /import/products
 * body = { shopName, platform, products }
 */
importRouter.post("/products", async (req, res) => {
  try {
    const { shopName, platform, products } = req.body;

    if (!shopName || !platform || !products) {
      return res.json({ ok: false, error: "missing_params" });
    }

    // Firestore yolu:
    // mağazalar/{shopName}/platformlar/{platform}/ürünler/{ürünId}
    const baseRef = db
      .collection("mağazalar")
      .doc(String(shopName))
      .collection("platformlar")
      .doc(String(platform))
      .collection("ürünler");

    // ürünleri kaydet
    for (const item of products) {
      const id = encodeURIComponent(item.url);
      await baseRef.doc(id).set({
        başlık: item.title || "",
        fiyat: item.price || "",
        görüntü: item.image || "",
        URL: item.url || "",
        güncellendi: Date.now(),
      });
    }

    return res.json({
      ok: true,
      added: products.length,
      shopName,
      platform,
    });
  } catch (err) {
    console.error("IMPORT ERROR:", err);
    return res.json({ ok: false, error: "import_failed" });
  }
});
