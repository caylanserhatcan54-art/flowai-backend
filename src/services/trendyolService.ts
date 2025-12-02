import axios from "axios";

export async function getTrendyolProducts({ supplierId, apiKey, apiSecret }) {
  const url = `https://api.trendyol.com/sapigw/suppliers/${supplierId}/products`;

  try {
    const response = await axios.get(url, {
      auth: {
        username: apiKey,
        password: apiSecret,
      },
      headers: {
        "User-Agent": "AI-Assistant",
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    return {
      ok: true,
      total: response.data.totalElements,
      products: response.data.content,
    };
  } catch (error: any) {
    console.error("Trendyol API ERROR:", error.response?.data || error.message);

    return {
      ok: false,
      error: error.response?.data || error.message,
    };
  }
}
