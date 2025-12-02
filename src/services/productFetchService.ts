import { db } from "../config/firebase";

export async function getAllShopProducts(shopId: string) {
  try {
    if (!shopId) return [];

    const visionSnap = await db
      .collection("shops")
      .doc(shopId)
      .collection("visionProducts")
      .get();

    const manualSnap = await db
      .collection("shops")
      .doc(shopId)
      .collection("products")
      .get();

    const visionProducts = visionSnap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      source: "vision"
    }));

    const manualProducts = manualSnap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
      source: "manual"
    }));

    return [...visionProducts, ...manualProducts];
  } catch (err) {
    console.error("getAllShopProducts ERROR:", err);
    return [];
  }
}
