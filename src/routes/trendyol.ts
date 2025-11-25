import express from "express";
import puppeteer from "puppeteer";

export const trendyolRouter = express.Router();

/**
 * Trendyol ürün listeleme sayfasını tamamen yüklemek için
 * infinite scroll fonksiyonu
 */
async function autoScroll(page: any) {
  await page.evaluate(async () => {
    await new Promise<void>((resolve) => {
      let totalHeight = 0;
      const distance = 800;

      const timer = setInterval(() => {
        const scrollHeight = document.body.scrollHeight;

        window.scrollBy(0, distance);
        totalHeight += distance;

        if (totalHeight >= scrollHeight - 1000) {
          clearInterval(timer);
          resolve();
        }
      }, 400);
    });
  });
}

/**
 * Trendyol mağaza tarama endpoint
 * /trendyol/scan
 */
trendyolRouter.post("/scan", async (req, res) => {
  const { merchantId } = req.body;

  if (!merchantId) {
    return res.status(400).json({ error: "merchantId required" });
  }

  const url = `https://www.trendyol.com/sr?mid=${merchantId}`;

  try {
    const browser = await puppeteer.launch({
      headless: false,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-blink-features=AutomationControlled",
        "--disable-web-security",
      ],
    });

    const page = await browser.newPage();

    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123 Safari/537.36"
    );

    await page.goto(url, { waitUntil: "networkidle2", timeout: 90000 });

    // Sayfa tam yüklenene kadar scroll
    await autoScroll(page);

    // Trendyol ürün kart seçicileri
    const products = await page.evaluate(() => {
      const items: any[] = [];
      const cards = document.querySelectorAll("div.p-card-wrppr");

      cards.forEach((card) => {
        const title =
          card.querySelector("span.prdct-desc-cntnr-name")?.textContent?.trim() ||
          card.querySelector("span.product-name")?.textContent?.trim() ||
          null;

        const brand =
          card.querySelector("span.prdct-desc-cntnr-ttl")?.textContent?.trim() ||
          null;

        const price =
          card.querySelector("div.prc-box-dscntd")?.textContent?.trim() ||
          card.querySelector("div.prc-box-sllng")?.textContent?.trim() ||
          null;

        const img =
          (card.querySelector("img") as HTMLImageElement)?.src ||
          (card.querySelector("img") as HTMLImageElement)?.getAttribute("data-src") ||
          null;

        const link = (card.querySelector("a") as HTMLAnchorElement)?.href || null;

        if (title && link) {
          items.push({ title, brand, price, img, link });
        }
      });

      return items;
    });

    await browser.close();

    return res.json({
      ok: true,
      merchantId,
      count: products.length,
      sample: products.slice(0, 10),
    });
  } catch (err: any) {
    return res.status(500).json({
      error: "scraper_failed",
      details: err.message,
    });
  }
});
