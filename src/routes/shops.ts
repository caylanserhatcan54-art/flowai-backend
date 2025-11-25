import { Router } from "express";
import { db } from "../config/firebase";

export const shopRouter = Router();

/* --------------------------------------
 * 1) MAĞAZA KAYDI
 * -------------------------------------- */
shopRouter.post("/register", async (req, res) => {
  try {
    const { name, platform, storeUrl, whatsappNumber } = req.body;

    if (!name || !platform || !storeUrl) {
      return res.status(400).json({
        error: "missing_fields",
        details: "name, platform, storeUrl zorunlu.",
      });
    }

    const shopData = {
      name,
      platform,
      storeUrl,
      whatsappNumber: whatsappNumber || null,
      settings: {
        redirectToWhatsApp: false,
        ownerModeEnabled: true,
        showCompetitorPrices: false,
      },
      competitors: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const added = await db.collection("shops").add(shopData);

    return res.json({
      ok: true,
      shopId: added.id,
      shop: shopData,
    });
  } catch (err: any) {
    return res.status(500).json({
      error: "shop_register_failed",
      details: err.message,
    });
  }
});

/* --------------------------------------
 * 2) Mağaza Bilgisi
 * -------------------------------------- */
shopRouter.get("/:shopId", async (req, res) => {
  try {
    const snap = await db.collection("shops").doc(req.params.shopId).get();
    if (!snap.exists) return res.status(404).json({ error: "shop_not_found" });

    return res.json({
      ok: true,
      shopId: req.params.shopId,
      shop: snap.data(),
    });
  } catch (err: any) {
    return res.status(500).json({
      error: "shop_get_failed",
      details: err.message,
    });
  }
});

/* --------------------------------------
 * 3) Ayar Güncelleme
 * -------------------------------------- */
shopRouter.put("/:shopId/settings", async (req, res) => {
  try {
    const { whatsappNumber, settings } = req.body;
    const shopRef = db.collection("shops").doc(req.params.shopId);

    const updateData: any = {
      updatedAt: Date.now(),
    };

    if (whatsappNumber !== undefined) {
      updateData.whatsappNumber = whatsappNumber;
    }

    if (settings) {
      updateData.settings = settings;
    }

    await shopRef.update(updateData);
    const snap = await shopRef.get();

    return res.json({ ok: true, shop: snap.data() });
  } catch (err: any) {
    return res.status(500).json({
      error: "settings_update_failed",
      details: err.message,
    });
  }
});

/* --------------------------------------
 * 4) Rakip Ekle / Sil
 * -------------------------------------- */
shopRouter.post("/:shopId/competitors", async (req, res) => {
  try {
    const { action, url } = req.body;

    if (!action || !url)
      return res.status(400).json({ error: "missing_fields" });

    const shopRef = db.collection("shops").doc(req.params.shopId);
    const snap = await shopRef.get();

    if (!snap.exists) return res.status(404).json({ error: "shop_not_found" });

    const competitors: string[] = snap.data()?.competitors || [];
    let updated = competitors;

    if (action === "add" && !competitors.includes(url)) {
      updated = [...competitors, url];
    }

    if (action === "remove") {
      updated = competitors.filter((c) => c !== url);
    }

    await shopRef.update({
      competitors: updated,
      updatedAt: Date.now(),
    });

    return res.json({
      ok: true,
      competitors: updated,
    });
  } catch (err: any) {
    return res.status(500).json({
      error: "competitors_update_failed",
      details: err.message,
    });
  }
});
