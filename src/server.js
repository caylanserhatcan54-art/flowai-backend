"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// -------------------------
// 🔥 Firebase önce yüklenmeli
// -------------------------
require("./config/firebase");
var express_1 = require("express");
var cors_1 = require("cors");
var dotenv_1 = require("dotenv");
var morgan_1 = require("morgan");
var path_1 = require("path");
var routes_1 = require("./routes");
// -------------------------
// ❗ SSL Sertifika Doğrulamasını Kapat (Trendlyo API için şart)
// -------------------------
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
// ENV yükle
dotenv_1.default.config();
// Express başlat
var app = (0, express_1.default)();
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use((0, morgan_1.default)("dev"));
// -------------------------
// 📁 PUBLIC klasörünü servis et
// Bu sayede widget.js dışarıdan erişilebilir olur
// -------------------------
app.use(express_1.default.static(path_1.default.join(__dirname, "..", "public")));
// -------------------------
// API ROUTES
// -------------------------
app.use("/", routes_1.default);
// -------------------------
// HEALTH CHECK
// -------------------------
app.get("/health", function (_req, res) {
    res.json({
        status: "ok",
        time: new Date().toISOString(),
    });
});
// -------------------------
// PORT
// -------------------------
var PORT = process.env.PORT || 4000;
app.listen(PORT, function () {
    console.log("\uD83D\uDE80 Server running on port ".concat(PORT));
});
