import axios from "axios";

// 🔵 1) VISION – LLaVA ile resim analizi
export async function runOllamaVision(prompt: string, imageBuffer: Buffer) {
  try {
    const response = await axios.post("http://localhost:11434/api/generate", {
      model: "llava:latest",       // 🔥 Görüntü analizi için doğru model
      prompt,
      images: [imageBuffer.toString("base64")]
    });

    return response.data.response;

  } catch (err: any) {
    console.error("Ollama Vision Error:", err.response?.data || err.message);
    throw new Error("Ollama Vision çalıştırılırken hata oluştu.");
  }
}

// 🔵 2) CHAT – Llama3.1 ile sohbet + öneri
export async function runOllamaLLM(prompt: string) {
  try {
    const response = await axios.post("http://localhost:11434/api/generate", {
      model: "llama3.1:latest",    // 🔥 Chat/öneri için en iyi ücretsiz model
      prompt
    });

    return response.data.response;

  } catch (err: any) {
    console.error("Ollama LLM Error:", err.response?.data || err.message);
    throw new Error("Ollama LLM çalıştırılırken hata oluştu.");
  }
}
