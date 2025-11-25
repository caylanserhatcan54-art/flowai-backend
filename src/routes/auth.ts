import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { firestore } from "@config/firebase";

export const authRouter = Router();

/* ===========================
   REGISTER
=========================== */
authRouter.post("/register", async (req, res) => {
  console.log("REGISTER BODY:", req.body); // ← Debug

  try {
    const { shopName, email, password } = req.body;

    if (!shopName || !email || !password) {
      return res.status(400).json({ error: "Eksik bilgiler" });
    }

    const existing = await firestore
      .collection("shops")
      .where("email", "==", email)
      .get();

    if (!existing.empty) {
      return res.status(400).json({ error: "Bu e-posta zaten kayıtlı." });
    }

    const hashed = await bcrypt.hash(password, 10);

    const shopRef = await firestore.collection("shops").add({
      shopName,
      email,
      password: hashed,
      createdAt: Date.now(),
    });

    return res.json({
      success: true,
      shopId: shopRef.id,
    });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ error: "Sunucu hatası" });
  }
});

/* ===========================
   LOGIN
=========================== */
authRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("LOGIN BODY:", req.body);

    if (!email || !password) {
      return res.status(400).json({ success: false, error: "Eksik bilgiler" });
    }

    // Firestore'da mail arama
    const snap = await firestore
      .collection("shops")
      .where("email", "==", email)
      .get();

    if (snap.empty) {
      return res.status(400).json({ success: false, error: "E-posta bulunamadı" });
    }

    // Tek dökümanı al
    const shopDoc = snap.docs[0];
    const shopData = shopDoc.data();

    // Şifre kontrol
    const isValid = await bcrypt.compare(password, shopData.password);
    if (!isValid) {
      return res.status(400).json({ success: false, error: "Şifre yanlış" });
    }

    // JWT oluştur
    const token = jwt.sign(
      { shopId: shopDoc.id },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    console.log("🔥 LOGIN SUCCESS:", {
      token,
      shopId: shopDoc.id,
      shopName: shopData.shopName,
      email: shopData.email
    });

    // FRONTEND’E GİDECEK VERİ
    return res.json({
      success: true,
      token,
      shopId: shopDoc.id,
      shopName: shopData.shopName,
      email: shopData.email
    });

  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({
      success: false,
      error: "Sunucu hatası"
    });
  }
});
