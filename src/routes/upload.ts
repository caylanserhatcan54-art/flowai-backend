import { Router } from "express";
import multer from "multer";
import { getStorage } from "firebase-admin/storage";

export const uploadRouter = Router();

// Multer geçici hafıza kullanır
const upload = multer({ storage: multer.memoryStorage() });

// ------------------------------
// POST /api/uploads/logo
// ------------------------------
uploadRouter.post("/logo", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.json({ ok: false, error: "file_missing" });
    }

    const bucket = getStorage().bucket();
    const fileName = `logos/${Date.now()}-${req.file.originalname}`;
    const file = bucket.file(fileName);

    await file.save(req.file.buffer, {
      metadata: { contentType: req.file.mimetype },
    });

    const logoUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;

    return res.json({ ok: true, url: logoUrl });
  } catch (err) {
    console.error("UPLOAD ERROR:", err);
    return res.json({ ok: false, error: "upload_failed" });
  }
});
