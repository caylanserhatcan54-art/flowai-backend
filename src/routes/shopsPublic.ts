import { Router } from "express";
import { db } from "../config/firebase";

export const shopsPublicRouter = Router();

/**
 * PUBLIC SHOP INFO
 * /api/shop/public/:shopId
 */
shopsPublicRouter.get("/:shopId", async (req, res) => {
  try {
    const { shopId } = req.params;

    const shopSnap = await db.collection("shops").doc(shopId).get();
    if (!shopSnap.exists) {
      return res.json({ ok: false, error: "shop_not_found" });
    }

    const shop = shopSnap.data();

    // platformlar
    const platformsSnap = await db
      .collection("shops")
      .doc(shopId)
      .collection("platforms")
      .get();

    const platforms: any[] = [];

    for (const p of platformsSnap.docs) {
      const platformId = p.id;

      const productsSnap = await db
        .collection("shops")
        .doc(shopId)
        .collection("platforms")
        .doc(platformId)
        .collection("products")
        .get();

      const products = productsSnap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      platforms.push({
        id: platformId,
        products,
      });
    }

    return res.json({
      ok: true,
      shop: {
        name: shop.name,
        logoUrl: shop.logoUrl || null,
        plan: shop.plan || "standard",
      },
      platforms,
    });
  } catch (err: any) {
    return res.status(500).json({
      ok: false,
      error: err.message,
    });
  }
});
