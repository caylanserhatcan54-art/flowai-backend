import axios from "axios";
import { db } from "../config/firebase";

/* -------------------------------------------------------------
   1) REGEX ile LM Studio cevabından JSON ayıklayıcı
------------------------------------------------------------- */
function extractJSON(text: string) {
  try {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;

    return JSON.parse(match[0]);
  } catch (err) {
    return null;
  }
}

/* -------------------------------------------------------------
   2) Telefon kılıfı heuristiği
------------------------------------------------------------- */
function looksLikePhoneCase(product: any) {
  if (!product) return false;
  const name = (product.name || "").toLowerCase();
  const desc = (product.description || "").toLowerCase();

  const keywords = ["case", "kılıf", "phone", "back cover"];

  return keywords.some(k => name.includes(k) || desc.includes(k));
}

/* -------------------------------------------------------------
   3) Boş alanları düzelt
------------------------------------------------------------- */
function fixProduct(product: any) {
  if (!product.name) product.name = "Tespit Edilen Ürün";
  if (!product.category) product.category = "Genel Ürün";
  if (!product.description) product.description = "Görselden otomatik tespit edilen ürün.";

  if (!Array.isArray(product.colors)) product.colors = [];
  if (!Array.isArray(product.sizes)) product.sizes = [];

  // Telefon kılıfı oto tahmin
  if (product.category === "Genel Ürün" && looksLikePhoneCase(product)) {
    product.category = "Telefon Aksesuarı";
    if (product.name === "Tespit Edilen Ürün") product.name = "Telefon Kılıfı";
  }

  return product;
}

/* -------------------------------------------------------------
   4) Ana Fonksiyon
------------------------------------------------------------- */
export async function analyzeAndSave(shopId: string, imageBase64: string) {
  try {
    const prompt = `
Sen bir e-ticaret ürün tanıma yapay zekasısın. 
Verilen görüntüdeki ürünü analiz et ve aşağıdaki kurallara göre JSON üret.

⚠️ Kurallar (çok önemli):
- ALANLARI ASLA BOŞ veya NULL bırakma.
- Tahmin etmen gerekiyorsa mantıklı bir tahmin yap.
- Kategori mutlaka bu listeden biri olmalı:
  [
    "Telefon Aksesuarı", "Giyim", "Ayakkabı", "Çanta", "Takı & Aksesuar",
    "Ev & Yaşam", "Mutfak Ürünleri", "Elektronik", "Alet & Nalbur",
    "Evcil Hayvan Ürünleri", "Kozmetik", "Kişisel Bakım",
    "Oyun & Hobi", "Spor Ürünleri", "Otomotiv Aksesuar",
    "Genel Ürün"
  ]
- Görsel dikdörtgen ve baskılı → Telefon Kılıfı olma ihtimali yüksek.
- Renkleri tahmin et.
- Açıklama görselin kısa özeti olsun.

⚠️ SADECE aşağıdaki formatta JSON üret:

{
  "name": "string",
  "category": "string",
  "colors": [],
  "sizes": [],
  "description": "string"
}
`;

    // LM Studio çağrısı
    const response = await axios.post(
      "http://localhost:1234/v1/chat/completions",
      {
        model: "qwen3-vl-2b-instruct",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${imageBase64}`
                }
              }
            ]
          }
        ],
        max_tokens: 500
      }
    );

    const raw = response.data.choices?.[0]?.message?.content || "";

    /* 🔍 JSON'u metinden ayıkla */
    let product = extractJSON(raw);

    if (!product) {
      product = {
        name: null,
        category: null,
        colors: [],
        sizes: [],
        description: null
      };
    }

    /* 🔧 Boş alanları düzelt */
    product = fixProduct(product);

    /* 💾 Firestore'a Kaydet */
    const saveRef = await db
      .collection("shops")
      .doc(shopId)
      .collection("products")
      .add({
        ...product,
        createdAt: Date.now()
      });

    return {
      ok: true,
      product,
      saved: { ok: true, productId: saveRef.id }
    };

  } catch (err: any) {
    console.error("VISION ERROR:", err.message);
    return { ok: false, error: err.message };
  }
}
