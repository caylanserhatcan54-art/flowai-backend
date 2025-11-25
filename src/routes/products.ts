import { Router } from "express";
import { extractProducts } from "../services/products";

export const productRouter = Router();

productRouter.post("/extract", async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ ok: false, error: "url_required" });
    }

    const result = await extractProducts(url);
    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({
      ok: false,
      error: "server_error",
      details: err.message,
    });
  }
});
