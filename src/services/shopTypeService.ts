import axios from "axios";
import { db } from "../config/firebase";

/**
 * Mağaza ürünlerini getir ve AI ile tür tespiti yap
 */
export async function detectShopType(shopId: string, storeUrl: string) {
  try {
    console.log("🔍 Shop type detection started:", shopId, storeUrl);

    const productApiUrl = `https://floral-violet-f55f.caylanserhatcan54.workers.dev/?url=${encodeURIComponent(
      storeUrl
    )}`;

    // HTML çek
    const htmlRes = await axios.get(productApiUrl, {
      timeout: 15000,
    });

    const html = htmlRes.data || "";

    // Çok kısa HTML hata
    if (html.length < 50) {
      await db.collection("shops").doc(shopId).update({
        type: "unknown",
        updatedAt: Date.now(),
      });

      return { ok: false, error: "html_empty" };
    }

    // AI ANALİZ → LM Studio veya başka provider’a göre ayarla
    const aiRes = await axios.post("http://localhost:1234/v1/chat/completions", {
      model: "qwen2.5-coder:7b",
      messages: [
        {
          role: "system",
          content:
            "Sen bir e-ticaret uzmanısın. HTML içeriğine bakarak mağazanın türünü tahmin et. Örnek türler: giyim, ayakkabı, çanta, telefon kılıfı, kişisel bakım, kozmetik, teknoloji, market, ev dekorasyon, aksesuar, hobi, oyuncak, oto aksesuar vb. Sadece 1 tane temiz kategori döndür.",
        },
        {
          role: "user",
          content: html.substring(0, 5000),
        },
      ],
      max_tokens: 100,
    });

    const shopType =
      aiRes?.data?.choices?.[0]?.message?.content?.trim() || "unknown";

    console.log("🎯 Detected Shop Type:", shopType);

    // Firestore’a kaydet
    await db.collection("shops").doc(shopId).update({
      type: shopType,
      updatedAt: Date.now(),
    });

    return {
      ok: true,
      shopId,
      type: shopType,
    };
  } catch (err: any) {
    console.error("❌ detectShopType ERROR:", err.message);

    await db.collection("shops").doc(shopId).update({
      type: "unknown",
      updatedAt: Date.now(),
    });

    return {
      ok: false,
      error: err.message,
      type: "unknown",
    };
  }
}
