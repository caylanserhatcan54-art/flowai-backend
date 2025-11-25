import axios from "axios";

export async function fetchTrendyolProducts(merchantId: string) {
  let page = 1;
  let allProducts: any[] = [];

  while (true) {
    const url = `https://public.trendyol.com/discovery-web-searchgw-service/v2/api/infinite-scroll/sr?mid=${merchantId}&os=1&culture=tr-TR&pi=${page}`;

    try {
      const response = await axios.get(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36",
          Accept: "application/json",
        },
      });

      const products =
        response.data?.result?.products ||
        response.data?.result?.productList ||
        [];

      if (!products.length) {
        break; // Bitti
      }

      allProducts.push(...products);
      page++;
    } catch (err) {
      console.error("Trendyol API Error:", err);
      break;
    }
  }

  return allProducts;
}
