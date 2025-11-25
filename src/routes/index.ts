import { Router } from "express";
import axios from "axios";

import { aiRouter } from "./ai";
import { shopRouter } from "./shops";
import { shopierRouter } from "./shopier";
import { webhookRouter } from "./webhooks";
import { billingRouter } from "./billing";
import { authRouter } from "./auth";
import { productRouter } from "./products";

// Router instance
const router = Router();

/* ---------------------------------------------
   🔐 AUTH
--------------------------------------------- */
router.use("/auth", authRouter);

/* ---------------------------------------------
   🤖 AI ASSISTANT
--------------------------------------------- */
router.use("/ai", aiRouter);

/* ---------------------------------------------
   🏪 SHOPS
--------------------------------------------- */
router.use("/shops", shopRouter);

/* ---------------------------------------------
   🧾 SHOPIER
--------------------------------------------- */
router.use("/shopier", shopierRouter);

/* ---------------------------------------------
   🪝 WEBHOOKS
--------------------------------------------- */
router.use("/webhooks", webhookRouter);

/* ---------------------------------------------
   💳 BILLING
--------------------------------------------- */
router.use("/billing", billingRouter);

/* ---------------------------------------------
   🛍 PRODUCTS SCRAPER
--------------------------------------------- */
router.use("/products", productRouter);

/* ---------------------------------------------
   🧪 NETWORK TEST — en kritik route
--------------------------------------------- */
router.get("/test-net", async (req, res) => {
  try {
    const response = await axios.get("https://www.google.com", {
      httpsAgent: new (require("https").Agent)({
        rejectUnauthorized: false, // ⭐ SSL bypass
      }),
    });

    return res.json({
      ok: true,
      size: String(response.data).length,
      message: "Backend internet bağlantısı ÇALIŞIYOR 🚀",
    });
  } catch (err: any) {
    return res.json({
      ok: false,
      error: "NETWORK FAILED ❌",
      details: err.message,
    });
  }
});

/* ---------------------------------------------
   ❤️ HEALTH CHECK
--------------------------------------------- */
router.get("/", (_req, res) => {
  res.json({
    status: "ok",
    message: "AI Commerce Backend Running 🚀",
  });
});

export default router;
