// -------------------------
// 🔥 Firebase önce yüklenmeli
// -------------------------
import "./config/firebase";

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import morgan from "morgan";
import path from "path";
import router from "./routes";

// -------------------------
// ❗ SSL Sertifika Doğrulamasını Kapat (Trendlyo API için şart)
// -------------------------
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

// ENV yükle
dotenv.config();

// Express başlat
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// -------------------------
// 📁 PUBLIC klasörünü servis et
// Bu sayede widget.js dışarıdan erişilebilir olur
// -------------------------
app.use(express.static(path.join(__dirname, "..", "public")));

// -------------------------
// API ROUTES
// -------------------------
app.use("/", router);

// -------------------------
// HEALTH CHECK
// -------------------------
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
  });
});

// -------------------------
// PORT
// -------------------------
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
