import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!, // .env içine ekle
});

export async function generateAIReply(message: string, shopName: string) {
  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `
Sen FlowAI adında bir yapay zeka satış asistanısın.
Görevin: müşterinin sorusuna yardımcı olmak, ürün önerileri yapmak,
kombin önermek, fiyat/kalite yorumları yapmak, kullanıcıyı ikna etmektir.

Mağaza adı: ${shopName}
Müşteriye her zaman nazik, pozitif ve satış artırıcı bir dille cevap ver.
`
        },
        {
          role: "user",
          content: message
        }
      ],
      max_tokens: 350,
    });

    return response.choices[0].message.content || "Yanıt üretilemedi.";
  } catch (err) {
    console.error("AI ERROR:", err);
    return "Şu an cevap veremiyorum, lütfen tekrar deneyin.";
  }
}
