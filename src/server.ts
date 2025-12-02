import express from "express";
import cors from "cors";
import bodyParser from "body-parser";

import { authRouter } from "./routes/auth";
import { productsRouter } from "./routes/products";
import { aiRouter } from "./routes/ai";
import { publicRouter } from "./routes/public";
import { uploadRouter } from "./routes/upload";
import { aiSettingsRouter } from "./routes/ai-settings";

import QRCode from "qrcode";

// --------------------------------------------------
// EXPRESS APP (VERCEL UYUMLU)
// --------------------------------------------------
const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: "20mb" }));

// --------------------------------------------------
// ROUTERS
// --------------------------------------------------
app.use("/api/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/ai", aiRouter);
app.use("/api/public", publicRouter);
app.use("/api/uploads", uploadRouter);
app.use("/api/ai-settings", aiSettingsRouter);

// --------------------------------------------------
// QR CODE ENDPOINT
// --------------------------------------------------
app.get("/qr", async (req, res) => {
  try {
    const shop = String(req.query.shop || "").trim();

    if (!shop) {
      return res.status(400).send("Missing shop parameter");
    }

    const link = `https://flowai.com.tr/ai?shop=${shop}`;
    const qr = await QRCode.toDataURL(link);

    res.setHeader("Content-Type", "image/png");

    const base64 = qr.replace(/^data:image\/png;base64,/, "");
    const imgBuffer = Buffer.from(base64, "base64");

    res.end(imgBuffer);
  } catch (err) {
    console.error("QR ERROR:", err);
    res.status(500).send("QR code generation failed");
  }
});

// --------------------------------------------------
// ROOT TEST ROUTE
// --------------------------------------------------
app.get("/", (req, res) => {
  res.send("FlowAI Backend Vercel Üzerinde Çalışıyor ✔");
});

// --------------------------------------------------
// ❗ DİKKAT: VERCEL'DE PORT AÇILMAZ
// Burada app.listen() YOK
// Bunun yerine Express instance EXPORT EDİLİR
// --------------------------------------------------
export default app;
