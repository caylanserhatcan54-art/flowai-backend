import { extractProducts } from "./productsService";   // ✔ DOĞRU IMPORT
import { saveImportedProduct } from "./productSaveService";  // Kayıt fonksiyonun burada
import { db } from "../config/firebase";

export async function importProductsForShop(shopId: string, url: string) {
  try {
    // 1) Ürünleri çek
    const result = await extractProducts(url);

    if (!result.ok) {
      return {
        ok: false,
        error: result.error || "extract_failed",
      };
    }

    const products = result.products || [];

    // 2) Boşsa direkt dön
    if (products.length === 0) {
      return {
        ok: false,
        error: "no_products_found",
      };
    }

    // 3) Tek tek Firestore'a kaydet
    const saved: any[] = [];

    for (const p of products) {
      const savedProduct = await saveImportedProduct(shopId, p);
      saved.push(savedProduct);
    }

    // 4) Mağazanın ürün sayısını güncelle
    await db.collection("shops").doc(shopId).update({
      updatedAt: Date.now(),
      lastImportCount: products.length,
    });

    return {
      ok: true,
      imported: saved.length,
      products: saved,
    };

  } catch (err: any) {
    console.error("IMPORT ERROR:", err);
    return {
      ok: false,
      error: err.message || "unexpected_error",
    };
  }
}
