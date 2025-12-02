import { Router } from "express";
import { db } from "../config/firebase";

export const accountRouter = Router();

accountRouter.get("/shop/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const snap = await db.collection("users").doc(userId).get();
    if (!snap.exists) {
      return res.json({ ok: true, shopId: null });
    }

    return res.json({
      ok: true,
      shopId: snap.data()?.shopId || null
    });
  } catch (e: any) {
    return res.status(500).json({ ok: false, error: e.message });
  }
});
