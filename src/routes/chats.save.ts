import { Router } from "express";
import { firestore } from "@config/firebase";

export const chatsSaveRouter = Router();

/**
 * Mesajı Firestore'a kaydeder
 * Body:
 * {
 *    shopId: "",
 *    chatId: "",
 *    role: "user" | "assistant",
 *    text: ""
 * }
 */
chatsSaveRouter.post("/", async (req, res) => {
  try {
    const { shopId, chatId, role, text } = req.body;

    if (!shopId || !chatId || !role || !text) {
      return res.status(400).json({ error: "Eksik bilgiler" });
    }

    const chatRef = firestore.collection("chats").doc(chatId);
    const snap = await chatRef.get();

    // Eğer chat yoksa oluştur
    if (!snap.exists) {
      await chatRef.set({
        shopId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        lastMessage: text,
        messages: [],
      });
    }

    // Mesaj ekle
    await chatRef.update({
      updatedAt: Date.now(),
      lastMessage: text,
      messages: firestore.FieldValue.arrayUnion({
        role,
        text,
        time: Date.now(),
      }),
    });

    res.json({ success: true });
  } catch (err) {
    console.error("Chat save error:", err);
    res.status(500).json({ error: "Sunucu hatası" });
  }
});
