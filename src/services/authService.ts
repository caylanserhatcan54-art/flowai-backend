import { db } from "../config/firebase";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function login(email: string, password: string) {
  const snap = await db.collection("users").where("email", "==", email).get();

  if (snap.empty) {
    return { ok: false, error: "email_not_found" };
  }

  const user = { id: snap.docs[0].id, ...snap.docs[0].data() } as any;

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return { ok: false, error: "invalid_password" };
  }

  const token = jwt.sign(
    { uid: user.id, email: user.email },
    process.env.JWT_SECRET!,
    { expiresIn: "30d" }
  );

  // ✔ YENİ: Default shopId = "uygulama"
  const shopId = user.shopId || "uygulama";

  return {
    ok: true,
    token,
    shopId,
    shopName: user.shopName || "Mağazam",
    email: user.email
  };
}
