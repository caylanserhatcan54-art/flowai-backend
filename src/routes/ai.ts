import { Router } from "express";
import axios from "axios";
import * as cheerio from "cheerio";
import { db } from "../config/firebase";

export const aiRouter = Router();

/**
 * ---------------------------------------------------------
 * 🧠 1) MÜŞTERİ MODU — /ai/chat
 * ---------------------------------------------------------
 * HTML + URL → OLLAMA → Müşteri cevabı
 */
aiRouter.post("/chat", async (req, res) => {
  try {
    const { question, currentUrl, pageHtml, shopId } = req.body;

    if (!question || !pageHtml || !currentUrl) {
      return res.status(400).json({
        error: "missing_fields",
        details: "question, currentUrl ve pageHtml zorunlu.",
      });
    }

    // 1) HTML'i işle
    const $ = cheerio.load(pageHtml);

    let productTexts: string[] = [];

    // Trendyol
    $("div.p-card-chldrn-cntnr").each((i, el) => {
      productTexts.push($(el).text());
    });

    // Hepsiburada
    $("li.productListContent-item").each((i, el) => {
      productTexts.push($(el).text());
    });

    // Shopify, Ikas, IdeaSoft
    $("[class*=product], [id*=product]").each((i, el) => {
      productTexts.push($(el).text());
    });

    const allText = $("body").text().replace(/\s+/g, " ").trim();
    const combined = productTexts.slice(0, 20).join("\n---\n") + "\n\n" + allText.slice(0, 4000);

    const systemPrompt = `
Sen bir AI müşteri destek asistanısın.
Görevlerin:
- Sadece bu sayfadaki HTML'den okuduğun ürünlere göre cevap ver
- Uydurma bilgi verme
- Fiyat, renk, beden HTML'den çıkıyorsa söyle, çıkmıyorsa "görünmüyor" de
- Güvenlik sayfası (captcha) geldiyse müşteriye bildir
`;

    const userPrompt = `
Soru: ${question}

Sayfa URL: ${currentUrl}

Sayfa Metni:
${combined}
`;

    // 2) OLLAMA’ya gönder
    const response = await axios.post("http://localhost:11434/api/generate", {
      model: "llama3",
      prompt: systemPrompt + "\n\n" + userPrompt,
      stream: false,
    });

    return res.json({
      ok: true,
      answer: response.data.response,
    });
  } catch (err: any) {
    console.error("AI CHAT ERROR:", err);
    return res.status(500).json({
      error: "ai_failed",
      details: err.message,
    });
  }
});


/**
 * ---------------------------------------------------------
 * 🧠 2) OWNER MODE — /ai/owner/chat
 * ---------------------------------------------------------
 * Rakip mağaza linkleri → HTML toplama → OLLAMA analiz
 */
aiRouter.post("/owner/chat", async (req, res) => {
  try {
    const { shopId, question } = req.body;

    if (!shopId || !question) {
      return res.status(400).json({
        error: "missing_fields",
        details: "shopId ve question zorunlu.",
      });
    }

    // 1) Mağaza bilgilerini al
    const snap = await db.collection("shops").doc(shopId).get();

    if (!snap.exists) {
      return res.status(404).json({ error: "shop_not_found" });
    }

    const shop = snap.data();
    const competitors: string[] = shop?.competitors || [];

    // 2) Rakip mağazaları tara
    const competitorTexts: string[] = [];
    const axiosInstance = axios.create({
      httpsAgent: new (require("https").Agent)({
        rejectUnauthorized: false,
      }),
    });

    for (const url of competitors) {
      try {
        const html = await axiosInstance.get(url).then((r) => r.data);
        const $ = cheerio.load(html);
        const text = $("body").text().replace(/\s+/g, " ").trim();
        competitorTexts.push(`Rakip mağaza: ${url}\n${text.slice(0, 3500)}`);
      } catch (err) {
        competitorTexts.push(`Rakip mağaza: ${url}\n(Veri alınamadı)`);
      }
    }

    // 3) Owner Mode Prompt
    const systemPrompt = `
Sen profesyonel bir e-ticaret danışmanı yapay zekasısın.
Görevlerin:
- Rakip mağaza analizleri yap
- Fiyat karşılaştırması çıkar
- Trend ürün önerisi ver
- Stok tavsiyesi ver
- Kampanya önerisi ver
- Mağazanın güçlü / zayıf noktalarını değerlendir
`;

    const userPrompt = `
Mağaza Sahibi Sorusu:
${question}

Rakip Mağaza HTML Verileri:
${competitorTexts.join("\n\n---\n\n")}
`;

    // 4) OLLAMA’ya gönder
    const ai = await axios.post("http://localhost:11434/api/generate", {
      model: "llama3",
      prompt: systemPrompt + "\n\n" + userPrompt,
      stream: false,
    });

    return res.json({
      ok: true,
      answer: ai.data.response,
    });
  } catch (err: any) {
    console.error("OWNER MODE ERROR:", err);
    return res.status(500).json({
      error: "owner_mode_failed",
      details: err.message,
    });
  }
});
