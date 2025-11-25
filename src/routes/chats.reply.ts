import { Router } from "express";
import { firestore } from "@config/firebase";

export const chatsReplyRouter = Router();

/*
  ADMIN REPLY TO CUSTOMER
  POST /api/chats/reply
*/
chatsReplyRouter.post("/", async (req, res) => {
  try {
    const { shopId, conversationId, message } = req.body;

    if (!shopId || !conversationId || !message) {
      return res.status(400).json({ error: "Eksik bilgi" });
    }

    const ref = firestore
      .collection("shops")
      .doc(shopId)
      .collection("conversations")
      .doc(conversationId)
      .collection("messages");

    await ref.add({
      sender: "admin",
      message,
      timestamp: Date.now(),
    });

    return res.json({ success: true });
  } catch (err) {
    console.error("Reply error:", err);
    return res.status(500).json({ error: "Sunucu hatası" });
  }
});
