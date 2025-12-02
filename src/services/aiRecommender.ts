import { OpenAI } from "openai";
import { Product } from "../types/product";

const client = new OpenAI({
  baseURL: "http://localhost:11434/v1", // LM Studio / Ollama
  apiKey: "dummy",
});

/* ------------------------------------------
   ÜRÜN FİLTRELEME MOTORU (AI ÖNCESİ)
------------------------------------------- */
export function filterProducts(products: Product[], userMessage: string) {
  const msg = userMessage.toLowerCase();

  return products.filter((p) => {
    const title = p.title?.toLowerCase() || "";
    const priceNumber = Number(p.price?.replace(/[^\d]/g, "")) || 0;

    // Fiyat filtreleme
    if (msg.includes("tl") || msg.includes("₺")) {
      const match = msg.match(/(\d+)\s*(tl|₺)/i);
      if (match) {
        const maxPrice = Number(match[1]);
        if (priceNumber > maxPrice) return false;
      }
    }

    // Renk filtreleme
    const colors = ["siyah", "beyaz", "kırmızı", "mavi", "kahverengi", "yeşil"];
    for (const c of colors) {
      if (msg.includes(c) && !title.includes(c)) return false;
    }

    // Ürün tipi filtreleme
    const keywords = ["mont", "ceket", "elbise", "sweat", "pantolon"];
    for (const k of keywords) {
      if (msg.includes(k) && !title.includes(k)) return false;
    }

    return true;
  });
}


/* ------------------------------------------
   AI CEVAP MOTORU
------------------------------------------- */
export async function generateAIResponse(
  userMessage: string,
  products: Product[]
) {
  const prompt = `
Sen bir e-ticaret satış danışmanısın.
Kullanıcının mesajı: "${userMessage}"

Aşağıda filtrelenmiş uygun ürünler var:

${products
  .slice(0, 4)
  .map(
    (p, i) =>
      `${i + 1}) ${p.title} - Fiyat: ${p.price} - Link: ${p.link}`
  )
  .join("\n")}

Bu ürünleri mantıklı bir şekilde öner. Türkçe konuş.
Ürün kartlarının aynısını cevap içinde tekrar etme, sadece açıklama üret.
`;

  const aiRes = await client.chat.completions.create({
    model: "qwen:latest",
    messages: [{ role: "user", content: prompt }],
  });

  return aiRes.choices[0].message.content;
}
