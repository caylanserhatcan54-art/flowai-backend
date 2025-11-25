import { Router } from "express";
import { firestore } from "@config/firebase";

export const chatsDetailRouter = Router();

chatsDetailRouter.get("/", async (req, res) => {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({ error: "Chat ID gerekli" });
    }

    const messagesSnap = await firestore
      .collection("chats")
      .doc(id as string)
      .collection("messages")
      .orderBy("createdAt", "asc")
      .get();

    const messages = messagesSnap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    }));

    return res.json({ success: true, messages });
  } catch (err) {
    console.error("CHAT DETAIL ERROR:", err);
    return res.status(500).json({ error: "Sunucu hatası" });
  }
});
