import * as cheerio from "cheerio";

/* -------------------------------------------------------
   TİP
------------------------------------------------------- */
export interface ExtractResult {
  ok: boolean;
  platform: string;
  products: any[];
  sample: any[];
  raw?: any;
  error?: string;
  details?: string;
}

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
   → HTML dışarıdan geliyor (puppeteer ile)
------------------------------------------------------- */
export async function extractProducts(
  url: string,
  html: string
): Promise<ExtractResult> {
  const platform = detectPlatform(url);

  switch (platform) {
    case "trendyol":
      return extractFromTrendyol(html);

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
      return {
        ok: false,
        platform: "unknown",
        products: [],
        sample: [],
        error: "unknown_platform",
      };
  }
}

/* -------------------------------------------------------
  TRENDYOL PRODUCT EXTRACT
------------------------------------------------------- */
function extractFromTrendyol(html: string): ExtractResult {
  const $ = cheerio.load(html);

  const nextDataText = $("#__NEXT_DATA__").html();

  if (!nextDataText) {
    return {
      ok: false,
      platform: "trendyol",
      products: [],
      sample: [],
      error: "next_data_missing",
    };
  }

  try {
    const json = JSON.parse(nextDataText);

    const products =
      json?.props?.pageProps?.storeData?.storeProductList?.products ||
      json?.props?.pageProps?.products ||
      [];

    const safeProducts = Array.isArray(products) ? products : [];

    return {
      ok: true,
      platform: "trendyol",
      products: safeProducts,
      sample: safeProducts.slice(0, 5),
      raw: json,
    };
  } catch (err: any) {
    return {
      ok: false,
      platform: "trendyol",
      products: [],
      sample: [],
      error: "json_parse_failed",
      details: err.message,
    };
  }
}

/* -------------------------------------------------------
  HEPSIBURADA PRODUCT EXTRACT
------------------------------------------------------- */
function extractFromHepsiburada(html: string): ExtractResult {
  const match = html.match(/window\.__HB__INITIAL_STATE__\s*=\s*(\{.*?\});/s);

  if (!match) {
    return {
      ok: false,
      platform: "hepsiburada",
      products: [],
      sample: [],
      error: "hepsiburada_json_not_found",
    };
  }

  try {
    const json = JSON.parse(match[1]);

    const products =
      json?.search?.results?.products ||
      json?.product?.product ||
      [];

    const safeProducts = Array.isArray(products) ? products : [];

    return {
      ok: true,
      platform: "hepsiburada",
      products: safeProducts,
      sample: safeProducts.slice(0, 5),
      raw: json,
    };
  } catch (err: any) {
    return {
      ok: false,
      platform: "hepsiburada",
      products: [],
      sample: [],
      error: "hb_parse_error",
      details: err.message,
    };
  }
}

/* -------------------------------------------------------
  N11 PRODUCT EXTRACT
------------------------------------------------------- */
function extractFromN11(html: string): ExtractResult {
  const match = html.match(/"apiCacheData":(\[.*?\])/s);

  if (!match) {
    return {
      ok: false,
      platform: "n11",
      products: [],
      sample: [],
      error: "n11_json_not_found",
    };
  }

  try {
    const arr = JSON.parse(match[1]);
    const safeProducts = Array.isArray(arr) ? arr : [];

    return {
      ok: true,
      platform: "n11",
      products: safeProducts,
      sample: safeProducts.slice(0, 5),
      raw: arr,
    };
  } catch (err: any) {
    return {
      ok: false,
      platform: "n11",
      products: [],
      sample: [],
      error: "n11_parse_error",
      details: err.message,
    };
  }
}

/* -------------------------------------------------------
  AMAZON PRODUCT EXTRACT
------------------------------------------------------- */
function extractFromAmazon(html: string): ExtractResult {
  const ld = extractJSONLD(html);

  const apolloMatch = html.match(/"initial":(\{.*?\})/s);
  let apolloJson: any = null;
  try {
    if (apolloMatch) {
      apolloJson = JSON.parse(apolloMatch[1]);
    }
  } catch {
    apolloJson = null;
  }

  return {
    ok: true,
    platform: "amazon",
    products: [],
    sample: [],
    raw: {
      ld,
      apollo: apolloJson,
    },
  };
}

/* JSON-LD çıkar */
function extractJSONLD(html: string) {
  const $ = cheerio.load(html);
  const jsons: any[] = [];

  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const parsed = JSON.parse($(el).text());
      jsons.push(parsed);
    } catch (_) {}
  });

  return jsons;
}

/* -------------------------------------------------------
  SHOPIFY PRODUCT EXTRACT
------------------------------------------------------- */
function extractFromShopify(html: string): ExtractResult {
  const ld = extractJSONLD(html);

  return {
    ok: true,
    platform: "shopify",
    products: [],
    sample: [],
    raw: ld,
  };
}

/* -------------------------------------------------------
  SHOPIER EXTRACT
------------------------------------------------------- */
function extractFromShopier(html: string): ExtractResult {
  const match = html.match(/var productData = (\{.*?\});/s);

  if (!match) {
    return {
      ok: false,
      platform: "shopier",
      products: [],
      sample: [],
      error: "shopier_json_not_found",
    };
  }

  try {
    const json = JSON.parse(match[1]);
    const products = [json];

    return {
      ok: true,
      platform: "shopier",
      products,
      sample: products,
      raw: json,
    };
  } catch (err: any) {
    return {
      ok: false,
      platform: "shopier",
      products: [],
      sample: [],
      error: "shopier_parse_error",
      details: err.message,
    };
  }
}

/* -------------------------------------------------------
  IKAS EXTRACT
------------------------------------------------------- */
function extractFromIkas(html: string): ExtractResult {
  const match = html.match(/window\.__PRELOADED_STATE__\s*=\s*(\{.*?\})/s);

  if (!match) {
    return {
      ok: false,
      platform: "ikas",
      products: [],
      sample: [],
      error: "ikas_json_not_found",
    };
  }

  try {
    const json = JSON.parse(match[1]);

    return {
      ok: true,
      platform: "ikas",
      products: [],
      sample: [],
      raw: json,
    };
  } catch (err: any) {
    return {
      ok: false,
      platform: "ikas",
      products: [],
      sample: [],
      error: "ikas_parse_error",
      details: err.message,
    };
  }
}

/* -------------------------------------------------------
  IDEASOFT EXTRACT
------------------------------------------------------- */
function extractFromIdeasoft(html: string): ExtractResult {
  const match = html.match(/window\.__INITIAL_STATE__\s*=\s*(\{.*?\})/s);

  if (!match) {
    return {
      ok: false,
      platform: "ideasoft",
      products: [],
      sample: [],
      error: "ideasoft_json_not_found",
    };
  }

  try {
    const json = JSON.parse(match[1]);

    return {
      ok: true,
      platform: "ideasoft",
      products: [],
      sample: [],
      raw: json,
    };
  } catch (err: any) {
    return {
      ok: false,
      platform: "ideasoft",
      products: [],
      sample: [],
      error: "ideasoft_parse_error",
      details: err.message,
    };
  }
}
