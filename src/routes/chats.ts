import { Router } from "express";
import { firestore } from "@config/firebase";

export const chatsRouter = Router();

/*
  GET /api/chats/:shopId
  → Bu mağazanın tüm konuşmalarını getir
*/
chatsRouter.get("/:shopId", async (req, res) => {
  try {
    const { shopId } = req.params;

    const snap = await firestore
      .collection("shops")
      .doc(shopId)
      .collection("conversations")
      .orderBy("createdAt", "desc")
      .get();

    const conversations = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));

    return res.json({ success: true, conversations });
  } catch (err: any) {
    console.error("Chats list error:", err);
    return res.status(500).json({ error: "Sunucu hatası" });
  }
});
