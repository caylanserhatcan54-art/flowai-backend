import { Router } from "express";
import { firestore } from "@config/firebase";

export const chatsListRouter = Router();

chatsListRouter.get("/", async (req, res) => {
  try {
    const { shopId } = req.query;

    if (!shopId) {
      return res.status(400).json({ error: "shopId gerekli" });
    }

    const chatsSnap = await firestore
      .collection("chats")
      .where("shopId", "==", shopId)
      .orderBy("createdAt", "desc")
      .get();

    const chats = chatsSnap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));

    return res.json({ success: true, chats });
  } catch (err) {
    console.error("CHAT LIST ERROR:", err);
    return res.status(500).json({ error: "Sunucu hatası" });
  }
});
