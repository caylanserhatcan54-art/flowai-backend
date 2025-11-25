import admin from "firebase-admin";
import { productService } from "../products/product.service";

const firestore = admin.firestore();

export const webhookService = {
  async process(source, payload) {
    const logRef = firestore.collection("webhook_logs").doc();
    await logRef.set({ source, payload, receivedAt: Date.now() });

    if (source === "shopify") {
      await productService.listProducts("shop-id-placeholder");
    }

    return { processed: true };
  },
};
