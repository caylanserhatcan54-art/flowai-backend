import { Router } from "express";
import { firestore } from "@config/firebase";

export const chatsListRouter = Router();

/*
  GET /api/chats/:shopId
  → Mağazaya ait sohbet listesini getirir
*/
chatsListRouter.get("/:shopId", async (req, res) => {
  try {
    const { shopId } = req.params;

    const snap = await firestore
      .collection("conversations")
      .where("shopId", "==", shopId)
      .orderBy("updatedAt", "desc")
      .get();

    const conversations = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));

    return res.json({ success: true, conversations });
  } catch (err) {
    console.error("Chat list error:", err);
    return res.status(500).json({ error: "Sohbet listesi alınamadı" });
  }
});
