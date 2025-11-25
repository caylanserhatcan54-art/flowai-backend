import { Router } from "express";

export const shopifyProductsRouter = Router();

shopifyProductsRouter.get("/", async (req, res) => {
  res.json({
    ok: true,
    products: [],
  });
});
