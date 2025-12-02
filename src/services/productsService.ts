import { db } from "../config/firebase";

export async function getProductsForPlatform(shopId: string, platform: string) {
  const ref = db
    .collection("shops")
    .doc(shopId)
    .collection("platforms")
    .doc(platform)
    .collection("products");

  const snap = await ref.get();

  let products: any[] = [];

  snap.forEach((doc) => products.push({ id: doc.id, ...doc.data() }));

  return products;
}
