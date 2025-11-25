import { Router } from "express";

export const shopifyConnectRouter = Router();

shopifyConnectRouter.get("/", async (req, res) => {
  res.json({
    ok: true,
    message: "Shopify bağlantısı hazır!",
  });
});
