import { Router } from "express";
import QRCode from "qrcode";

export const qrRouter = Router();

qrRouter.get("/", async (req, res) => {
  try {
    const shop = String(req.query.shop || "").trim();

    if (!shop) {
      return res.status(400).json({ ok: false, error: "missing_shop" });
    }

    // AI chat linki
    const url = `https://flowai.com.tr/ai?shop=${shop}`;

    // PNG QR üret
    const qrPng = await QRCode.toBuffer(url, { width: 400 });

    res.setHeader("Content-Type", "image/png");
    return res.send(qrPng);

  } catch (err) {
    console.error("QR ERROR:", err);
    return res.status(500).json({ ok: false, error: "qr_failed" });
  }
});
