import { Router } from "express";
import { firestore } from "@config/firebase";

export const customerAiRouter = Router();

// Mesajı Firestore'a kaydetme fonksiyonu
async function saveMessage(shopId: string, conversationId: string, from: string, text: string) {
  await firestore
    .collection("conversations")
    .doc(conversationId)
    .collection("messages")
    .add({
      from,
      text,
      shopId,
      timestamp: Date.now(),
    });
}

// POST → Müşteri mesajı + AI cevabı
customerAiRouter.post("/", async (req, res) => {
  try {
    const { message, shopId } = req.body;

    if (!message || !shopId) {
      return res.status(400).json({ error: "Eksik veri" });
    }

    // Her müşteri için benzersiz konuşma ID
    const conversationId = `shop-${shopId}-${Math.floor(Date.now() / 1000)}`;

    // 🔵 Kullanıcı mesajını kaydet
    await saveMessage(shopId, conversationId, "user", message);

    // 🧠 OLLAMA'YA CHAT İSTEĞİ (HTTP ÜZERİNDEN)
    const ollamaRes = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3.1",
        messages: [{ role: "user", content: message }],
      }),
    });

    const data = await ollamaRes.json();

    const aiReply =
      data?.message?.content || "Size yardımcı olmak için buradayım!";

    // 🔴 Bot cevabını Firestore'a kaydet
    await saveMessage(shopId, conversationId, "bot", aiReply);

    // Widget'a cevap dön
    return res.json({
      success: true,
      answer: aiReply,
      conversationId,
    });

  } catch (err) {
    console.error("AI Chat API Error:", err);
    return res.status(500).json({ error: "Sunucu hatası" });
  }
});
