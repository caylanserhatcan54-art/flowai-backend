import { Router } from "express";
import { db } from "../config/firebase-admin";

export const fsDebugRouter = Router();

// Firestore mağaza yolunu tamamen keşfeder
fsDebugRouter.get("/scan", async (req, res) => {
  try {
    const shopId = String(req.query.shopId || "");
    if (!shopId) return res.json({ ok: false, error: "missing_shopId" });

    const output: any = {};

    // Firestore'daki tüm root koleksiyonları listele
    const rootCollections = await db.listCollections();

    for (const rootCol of rootCollections) {
      output[rootCol.id] = [];

      const docs = await rootCol.get();
      for (const doc of docs.docs) {
        // sadece mağaza ID eşleşirse detay isteyeceğiz
        if (doc.id == shopId) {
          output[rootCol.id].push(doc.id);

          const subColsLvl1 = await doc.ref.listCollections();
          for (const col1 of subColsLvl1) {
            output[`${rootCol.id}/${doc.id}/${col1.id}`] = [];

            const docsLvl2 = await col1.get();
            for (const d2 of docsLvl2.docs) {
              output[`${rootCol.id}/${doc.id}/${col1.id}`].push(d2.id);

              const subColsLvl2 = await d2.ref.listCollections();
              for (const col2 of subColsLvl2) {
                output[`${rootCol.id}/${doc.id}/${col1.id}/${d2.id}/${col2.id}`] = "OK";
              }
            }
          }
        }
      }
    }

    return res.json({ ok: true, structure: output });
  } catch (err) {
    console.error(err);
    return res.json({ ok: false, error: "scan_failed" });
  }
});
