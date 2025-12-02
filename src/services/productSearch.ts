import { Router } from "express";
import multer from "multer";
import fs from "fs";
import { analyzeImage, analyzeAndSave } from "../services/visionService";

const upload = multer({ dest: "uploads/" });

export const visionRouter = Router();

// --- 1) Sadece analiz ---
visionRouter.post("/analyze", upload.array("images", 20), async (req, res) => {
  try {
    const { shopId } = req.body;

    const files = req.files as Express.Multer.File[];
    let results: any[] = [];

    for (const file of files) {
      const buffer = fs.readFileSync(file.path);
      const out = await analyzeImage(buffer);
      results.push(out);
      fs.unlinkSync(file.path);
    }

    res.json({ ok: true, total: results.length, results });

  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// --- 2) Analiz + Firestore Kaydetme ---
visionRouter.post("/analyze-and-save", upload.array("images", 20), async (req, res) => {
  try {
    const { shopId } = req.body;

    if (!shopId) {
      return res.status(400).json({ ok: false, error: "shopId_missing" });
    }

    const files = req.files as Express.Multer.File[];
    let results: any[] = [];

    for (const file of files) {
      const buffer = fs.readFileSync(file.path);
      const out = await analyzeAndSave(buffer, shopId);
      results.push(out);
      fs.unlinkSync(file.path);
    }

    res.json({ ok: true, total: results.length, results });

  } catch (err: any) {
    res.status(500).json({ ok: false, error: err.message });
  }
});
