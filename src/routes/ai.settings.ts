import { Router } from "express";
import { firestore } from "@config/firebase";

export const aiSettingsRouter = Router();

/* Kişilik ayarını kaydet */
aiSettingsRouter.post("/save", async (req, res) => {
  try {
    const { shopId, personality, tone, rules } = req.body;

    await firestore.collection("ai_settings").doc(shopId).set({
      personality,
      tone,
      rules,
      updatedAt: Date.now(),
    });

    return res.json({ success: true });
  } catch (err) {
    console.error("AI settings save error:", err);
    return res.status(500).json({ error: "Sunucu hatası" });
  }
});

/* Kayıtlı kişilik ayarını getir */
aiSettingsRouter.get("/:shopId", async (req, res) => {
  try {
    const { shopId } = req.params;

    const snap = await firestore.collection("ai_settings").doc(shopId).get();

    if (!snap.exists) {
      return res.json({
        personality: "",
        tone: "",
        rules: "",
      });
    }

    return res.json(snap.data());
  } catch (err) {
    console.error("AI settings fetch error:", err);
    return res.status(500).json({ error: "Sunucu hatası" });
  }
});
