import { Router } from "express";
import { db } from "../config/firebase";

export const complaintsRouter = Router();

/**
 * Şikayet oluştur
 */
complaintsRouter.post("/create", async (req, res) => {
  try {
    const { shopId, message, summary, platform } = req.body;

    if (!shopId || !message)
      return res.json({ ok: false, error: "missing_fields" });

    const ref = db
      .collection("shops")
      .doc(shopId)
      .collection("complaints")
      .doc();

    await ref.set({
      message,
      summary,
      platform: platform || null,
      createdAt: Date.now(),
      status: "open",
    });

    return res.json({ ok: true, id: ref.id });
  } catch (err: any) {
    return res.json({ ok: false, error: err.message });
  }
});

/**
 * Şikayetleri listele
 */
complaintsRouter.get("/:shopId", async (req, res) => {
  try {
    const { shopId } = req.params;

    const snap = await db
      .collection("shops")
      .doc(shopId)
      .collection("complaints")
      .orderBy("createdAt", "desc")
      .get();

    const list = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));

    return res.json({ ok: true, complaints: list });
  } catch (err: any) {
    return res.json({ ok: false, error: err.message });
  }
});
