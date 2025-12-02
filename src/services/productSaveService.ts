import { db } from "../config/firebase";

export async function saveVisionProduct(shopId: string, product: any) {
  try {
    if (!shopId || typeof shopId !== "string") {
      return { ok: false, error: "invalid_shop_id" };
    }

    // Firestore doğru path:
    const ref = await db
      .collection("shops")
      .doc(shopId)
      .collection("visionProducts")
      .add({
        ...product,
        createdAt: Date.now()
      });

    return { ok: true, id: ref.id };
  } catch (err: any) {
    console.error("SAVE PRODUCT ERROR:", err.message);
    return { ok: false, error: err.message };
  }
}
