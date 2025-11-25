import { Router } from "express";
import { firestore } from "@config/firebase";
import ollama from "ollama";

export const chatsSendRouter = Router();

chatsSendRouter.post("/", async (req, res) => {
  try {
    const { chatId, shopId, message } = req.body;

    if (!chatId || !shopId || !message) {
      return res.status(400).json({ error: "Eksik bilgiler" });
    }

    // Kullanıcı mesajını Firestore'a kaydet
    await firestore
      .collection("chats")
      .doc(chatId)
      .collection("messages")
      .add({
        role: "user",
        text: message,
        createdAt: Date.now(),
      });

    // AI cevabı üret
    const response = await ollama.generate({
      model: "llama3.1",
      prompt: message,
    });

    const botReply = response.response || "Bir hata oluştu.";

    // Bot mesajını kaydet
    await firestore
      .collection("chats")
      .doc(chatId)
      .collection("messages")
      .add({
        role: "assistant",
        text: botReply,
        createdAt: Date.now(),
      });

    return res.json({ success: true, reply: botReply });
  } catch (err) {
    console.error("CHAT SEND ERROR:", err);
    return res.status(500).json({ error: "Sunucu hatası" });
  }
});
