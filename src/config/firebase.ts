import dotenv from "dotenv";
import path from "path";
import admin from "firebase-admin";

// .env dosyasını garanti yükle
dotenv.config({
  path: path.join(__dirname, "..", "..", ".env"),
});

if (!admin.apps.length) {
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIRESTORE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey,
    }),
  });

  console.log("🔥 Firebase Admin Initialized (config/firebase.ts)");
}

// Export
export const firebaseAdmin = admin;
export const firestore = admin.firestore();
