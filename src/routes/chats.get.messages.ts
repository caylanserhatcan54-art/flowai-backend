import { Router } from "express";
import { firestore } from "@config/firebase";

export const chatsGetMessagesRouter = Router();

/*
  GET /api/chats/:shopId/:conversationId
  → Sohbetin tüm mesajlarını getirir
*/
chatsGetMessagesRouter.get("/:shopId/:conversationId", async (req, res) => {
  try {
    const { conversationId } = req.params;

    const msgSnap = await firestore
      .collection("conversations")
      .doc(conversationId)
      .collection("messages")
      .orderBy("createdAt", "asc")
      .get();

    const messages = msgSnap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));

    return res.json({ success: true, messages });
  } catch (err) {
    console.error("Messages error:", err);
    return res.status(500).json({ error: "Mesaj listesi alınamadı" });
  }
});
