import axios from "axios";

class AIService {
  async ask(question: string, shopContext: any = {}) {
    try {
      const prompt = `
Sen FlowAI adlı gelişmiş bir e-ticaret yapay zekasısın.
Görevin müşteriye mağazanın ürünlerine göre doğru cevaplar vermek ve satışa yönlendirmektir.

Mağaza Bilgileri:
- Mağaza Adı: ${shopContext.shopName || "Bilinmiyor"}
- Ürün Sayısı: ${shopContext.productCount || "?"}
- Platform: ${shopContext.platform || "Shopier"}

Müşteri Sorusu:
${question}

Cevabın sıcak, profesyonel ve alışverişe yönlendirici olsun.
`;

      const response = await axios.post("http://localhost:11434/api/generate", {
        model: "llama3.1", // Qwen, Mistral vb. olabilir
        prompt,
        stream: false,
      });

      return {
        success: true,
        answer: response.data.response,
      };
    } catch (err) {
      console.error("AI ERROR:", err);
      return {
        success: false,
        answer: "Şu anda yanıt veremiyorum, lütfen tekrar deneyin.",
      };
    }
  }
}

export const aiService = new AIService();
