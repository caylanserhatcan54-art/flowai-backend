import { Router } from "express";
import axios from "axios";
import { db } from "../config/firebase";

export const visionRouter = Router();

/*
  Ürün görüntüsünden teknik özellik çıkarma
*/
visionRouter.post("/analyze", async (req, res) => {
  try {
    const { shopId, platform, imageBase64 } = req.body;

    if (!shopId || !platform || !imageBase64) {
      return res.status(400).json({ ok: false, error: "missing_fields" });
    }

    // AI PROMPT
    const prompt = `
Sen bir profesyonel ürün analiz uzmanısın.
GÖREVİN: Aşağıdaki ürünün fotoğrafını inceleyip teknik özelliklerini çıkarmak.

FORMAT:
{
  "isim": "",
  "kategori": "",
  "renk": "",
  "malzeme": "",
  "kullanım": "",
  "anahtar_kelime": [],
  "teknik_ozellikler": "",
  "kapsamli_aciklama": ""
}

Fotoğraf her kategori olabilir:
- moda (kazak, elbise, ayakkabı)
- elektronik (matkap, kulaklık, powerbank)
- hırdavat (çekiç, pense, silikon tabancası)
- mutfak (bıçak, blender, tencere)
- oto, petshop, spor, kozmetik, dekorasyon vb.
Hiçbir uydurma yapma, fotoğrafa göre gerçek analiz yap.

CEVAP: Sadece JSON döndür.
`;

    // LM Studio → görsel + text analizi
    const response = await axios.post("http://localhost:11434/api/generate", {
      model: "qwen2.5-vl", // senin model neyse
      prompt,
      images: [imageBase64],
      stream: false
    });

    const json = JSON.parse(response.data.response);

    // Firestore'a kaydet
    const ref = db
      .collection("shops")
      .doc(shopId)
      .collection("platforms")
      .doc(platform)
      .collection("analyzed_products")
      .doc();

    await ref.set({
      ...json,
      createdAt: Date.now()
    });

    return res.json({ ok: true, data: json });

  } catch (err) {
    console.log("VISION ERROR:", err);
    return res.status(500).json({ ok: false, error: err.message });
  }
});
