import { Router } from "express";
import { firestore } from "@config/firebase";
import ollama from "ollama";

export const recommendRouter = Router();

/*  
  AI ÖNERİ MOTORU  
  Kullanıcı: “Bana doğum günü için elbise öner” der →  
  Model: mağazanın ürünlerini veya kategorilerini analiz eder,  
  uygun öneri + link + kısa açıklama döner.
*/
recommendRouter.post("/", async (req, res) => {
  try {
    const { message, shopId } = req.body;

    if (!message || !shopId) {
      return res.status(400).json({ error: "Eksik bilgiler" });
    }

    // Firestore’dan mağaza ayarları / ürün bilgileri
    const shopDoc = await firestore.collection("shops").doc(shopId).get();

    if (!shopDoc.exists) {
      return res.status(404).json({ error: "Mağaza bulunamadı" });
    }

    const shop = shopDoc.data();

    const productInfo = shop.productInfo || "Mağaza ürün bilgisi eklenmemiş";

    // AI PROMPT
    const prompt = `
Sen bir E-Ticaret ürün öneri yapay zekasısın.
Görevin: Müşterinin yazdığı mesaja göre doğru ürünleri önermek.

Kurallar:
- Kısa, net, profesyonel konuş.
- Sadece mağazanın ürün bilgisine göre öneri yap.
- Eğer ürün bilgisi eksikse “Mağazada bu kategori mevcut değil” de.
- Ürün önerirken:
  • Ürün adı  
  • Kime uygun olduğu  
  • Neden önerildiği  
  • Varsa ürün linki  
şeklinde yaz.

Müşteri mesajı: "${message}"

Mağaza ürün bilgisi:
${productInfo}
`;

    // OLLAMA AI ÇALIŞTIRMA
    const response = await ollama.generate({
      model: "llama3.1",
      prompt,
    });

    return res.json({
      success: true,
      answer: response.response,
    });

  } catch (error) {
    console.error("AI RECOMMEND ERROR:", error);
    return res.status(500).json({ error: "Sunucu hatası" });
  }
});
