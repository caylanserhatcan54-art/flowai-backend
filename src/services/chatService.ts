import axios from "axios";
import { firestore } from "../config/firebase";

// --------------------------
// 🔥 ÜRÜNLERİ FIRESTORE'DAN ÇEK
// --------------------------
async function getProducts(shopId: string) {
  const snap = await firestore
    .collection("shops")
    .doc(shopId)
    .collection("products")
    .orderBy("createdAt", "desc")
    .get();

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data()
  }));
}

// --------------------------
// 🔥 MAĞAZA ASİSTANI PROMPT'U
// --------------------------
function buildPrompt(message: string, products: any[]) {
  return `
Sen mağaza için özel bir e-ticaret yapay zeka asistanısın.

Görevlerin:
- Ürünleri müşteriye uygun şekilde öner
- Kombin önerileri yap
- Ürün varyantlarını açıklığa kavuştur
- Kargo süresini (genelde 2-5 gün) standart cevapla
- Müşteriyi yönlendir (kategori, ürün tarifi)

DİKKAT:
- Sadece mağazadaki ürünleri referans al
- Ürün isimleri ve kategorileri aşağıda:

ÜRÜN LİSTESİ:
${products
  .map(
    (p) => `
• ${p.name}
  kategori: ${p.category}
  renkler: ${p.colors?.join(", ")}
  açıklama: ${p.description}
`
  )
  .join("\n")}

KULLANICI MESAJI:
"${message}"

Cevabın doğal, kısa ama yardımcı olsun.
`;
}

// --------------------------
// 🔥 OLLAMA METİN MODELİ (Llama 3.1 veya Qwen kullanabilirsin)
// --------------------------
export async function chatWithAssistant(shopId: string, message: string) {
  // 📌 Ürünleri çek
  const products = await getProducts(shopId);

  const prompt = buildPrompt(message, products);

  // Ollama API
  const response = await axios.post("http://localhost:11434/api/generate", {
    model: "llama3.1", // veya qwen2.5:7b / qwen3 vb.
    prompt
  });

  return {
    ok: true,
    reply: response.data.response
  };
}
