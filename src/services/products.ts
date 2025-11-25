import axios from "axios";
import * as cheerio from "cheerio";
import https from "https";

/* -------------------------------------------------------
   PLATFORM ALGILAMA
------------------------------------------------------- */
export function detectPlatform(url: string): string {
  if (url.includes("trendyol.com")) return "trendyol";
  if (url.includes("hepsiburada.com")) return "hepsiburada";
  if (url.includes("n11.com")) return "n11";
  if (url.includes("amazon.com.tr")) return "amazon";
  if (url.includes("myshopify.com") || url.includes("shopify")) return "shopify";
  if (url.includes("shopier.com")) return "shopier";
  if (url.includes("ikas.com")) return "ikas";
  if (url.includes("ideasoft")) return "ideasoft";

  return "unknown";
}

/* -------------------------------------------------------
   ANA FONKSİYON
------------------------------------------------------- */
export async function extractProducts(url: string) {
  try {
    const platform = detectPlatform(url);
    const html = await fetchHTML(url);

    if (!html) {
      return { ok: false, error: "html_fetch_failed" };
    }

    switch (platform) {
      case "trendyol":
        return extractFromTrendyol(url);

      case "hepsiburada":
        return extractFromHepsiburada(html);

      case "n11":
        return extractFromN11(html);

      case "amazon":
        return extractFromAmazon(html);

      case "shopify":
        return extractFromShopify(html);

      case "shopier":
        return extractFromShopier(html);

      case "ikas":
        return extractFromIkas(html);

      case "ideasoft":
        return extractFromIdeasoft(html);

      default:
        return { ok: false, error: "unknown_platform" };
    }
  } catch (err: any) {
    return { ok: false, error: "extract_failed", details: err.message };
  }
}

/* -------------------------------------------------------
  HTML GETİR (SSL DOĞRULAMA KAPALI — EN KRİTİK KISIM)
------------------------------------------------------- */
async function fetchHTML(url: string): Promise<string | null> {
  try {
    const response = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36",
        Accept: "text/html",
      },
      httpsAgent: new https.Agent({
        rejectUnauthorized: false, // 🔥 SSL kontrolü kapalı
      }),
    });

    return response.data;
  } catch (err) {
    console.log("FETCH ERROR:", err);
    return null;
  }
}

/* -------------------------------------------------------
  TRENDYOL (PUBLIC API) — EN SAĞLAM ÇÖZÜM
------------------------------------------------------- */
async function extractFromTrendyol(url: string) {
  try {
    const midMatch = url.match(/mid=(\d+)/);
    if (!midMatch) return { ok: false, error: "merchantId_not_found" };

    const merchantId = midMatch[1];
    const apiURL = `https://public.trendyol.com/discovery-web-searchgw-service/v2/api/infinite-scroll/sr?mid=${merchantId}&os=1&culture=tr-TR&pi=1`;

    const response = await axios.get(apiURL, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        Accept: "application/json",
      },
      httpsAgent: new https.Agent({
        rejectUnauthorized: false,
      }),
      timeout: 10000,
    });

    const data = response.data;

    const products =
      data?.result?.products ??
      data?.products ??
      [];

    return {
      ok: true,
      platform: "trendyol",
      merchantId,
      count: products.length,
      products,
      sample: products.slice(0, 5),
    };
  } catch (err: any) {
    return {
      ok: false,
      platform: "trendyol",
      error: err.message,
    };
  }
}

/* -------------------------------------------------------
  HEPSIBURADA
------------------------------------------------------- */
function extractFromHepsiburada(html: string) {
  const match = html.match(/window\.__HB__INITIAL_STATE__\s*=\s*(\{.*?\});/s);

  if (!match) {
    return { ok: false, error: "hepsiburada_json_not_found" };
  }

  try {
    const json = JSON.parse(match[1]);

    const products =
      json?.search?.results?.products ||
      json?.product?.product ||
      [];

    return {
      ok: true,
      count: products.length,
      products,
      sample: products.slice(0, 5),
    };
  } catch (err: any) {
    return { ok: false, error: "hb_parse_error", details: err.message };
  }
}

/* -------------------------------------------------------
  N11
------------------------------------------------------- */
function extractFromN11(html: string) {
  const match = html.match(/"apiCacheData":(\[.*?\])/s);

  if (!match) {
    return { ok: false, error: "n11_json_not_found" };
  }

  try {
    const arr = JSON.parse(match[1]);

    return {
      ok: true,
      count: arr.length,
      products: arr,
      sample: arr.slice(0, 5),
    };
  } catch (err: any) {
    return { ok: false, error: "n11_parse_error", details: err.message };
  }
}

/* -------------------------------------------------------
  AMAZON
------------------------------------------------------- */
function extractFromAmazon(html: string) {
  const ld = extractJSONLD(html);

  return {
    ok: true,
    ld,
  };
}

function extractJSONLD(html: string) {
  const $ = cheerio.load(html);
  const jsons: any[] = [];

  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const obj = JSON.parse($(el).text());
      jsons.push(obj);
    } catch (_) {}
  });

  return jsons;
}

/* -------------------------------------------------------
  SHOPIFY
------------------------------------------------------- */
function extractFromShopify(html: string) {
  return {
    ok: true,
    ld: extractJSONLD(html),
  };
}

/* -------------------------------------------------------
  SHOPIER
------------------------------------------------------- */
function extractFromShopier(html: string) {
  const match = html.match(/var productData = (\{.*?\});/s);

  if (!match) return { ok: false, error: "shopier_json_not_found" };

  try {
    const json = JSON.parse(match[1]);
    return {
      ok: true,
      product: json,
    };
  } catch (err: any) {
    return { ok: false, error: "shopier_parse_error", details: err.message };
  }
}

/* -------------------------------------------------------
  IKAS
------------------------------------------------------- */
function extractFromIkas(html: string) {
  const match = html.match(/window\.__PRELOADED_STATE__\s*=\s*(\{.*?\})/s);

  if (!match) return { ok: false, error: "ikas_json_not_found" };

  try {
    const json = JSON.parse(match[1]);
    return { ok: true, json };
  } catch (err: any) {
    return { ok: false, error: "ikas_parse_error", details: err.message };
  }
}

/* -------------------------------------------------------
  IDEASOFT
------------------------------------------------------- */
function extractFromIdeasoft(html: string) {
  const match = html.match(/window\.__INITIAL_STATE__\s*=\s*(\{.*?\})/s);

  if (!match) return { ok: false, error: "ideasoft_json_not_found" };

  try {
    const json = JSON.parse(match[1]);
    return { ok: true, json };
  } catch (err: any) {
    return { ok: false, error: "ideasoft_parse_error", details: err.message };
  }
}
