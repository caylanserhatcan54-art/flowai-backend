import { Router } from "express";
import { db } from "../config/firebase-admin";

export const shopRouter = Router();

/* ---------------------------------------------------------
   ÜRÜN KAYDETME → Chrome Extension
--------------------------------------------------------- */
shopRouter.post("/import-products", async (req, res) => {
  try {
    const { shopId, platform, products } = req.body;

    if (!shopId || !platform || !products) {
      return res.status(400).json({ ok: false, error: "missing_fields" });
    }

    console.log("📥 Ürün import başladı:", { shopId, platform, adet: products.length });

    // ✔ Admin SDK koleksiyon yolu
    const colRef = db
      .collection("shops")
      .doc(shopId)
      .collection("platformlar")
      .doc(platform)
      .collection("urunler");

    for (const p of products) {
      await colRef.add(p);
    }

    return res.json({ ok: true });
  } catch (err) {
    console.error("❌ ImportProducts Hatası:", err);
    return res.json({ ok: false, error: err.message });
  }
});

/* ---------------------------------------------------------
   MAĞAZA GETİR
--------------------------------------------------------- */
shopRouter.post("/get", async (req, res) => {
  try {
    const { shopId } = req.body;

    const ref = db.collection("shops").doc(shopId).collection("bilgiler").doc("profil");
    const snap = await ref.get();

    if (!snap.exists) {
      return res.json({ ok: false, error: "shop_not_found" });
    }

    return res.json({ ok: true, shop: snap.data() });
  } catch (err) {
    console.error("❌ GET SHOP Error:", err);
    return res.json({ ok: false, error: err.message });
  }
});
