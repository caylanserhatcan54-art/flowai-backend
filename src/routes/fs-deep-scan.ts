import { Router } from "express";
import { db } from "../config/firebase-admin";

export const fsDeepScanRouter = Router();

async function scanCollection(path: string, ref: FirebaseFirestore.CollectionReference, output: any) {
  const docs = await ref.get();
  output[path] = output[path] || [];

  for (const doc of docs.docs) {
    const docPath = `${path}/${doc.id}`;
    output[path].push(doc.id);

    const subCollections = await doc.ref.listCollections();
    for (const sub of subCollections) {
      await scanCollection(`${docPath}/${sub.id}`, sub, output);
    }
  }
}

fsDeepScanRouter.get("/all", async (req, res) => {
  try {
    const output: any = {};
    const rootCollections = await db.listCollections();

    for (const col of rootCollections) {
      await scanCollection(col.id, col, output);
    }

    return res.json({ ok: true, tree: output });
  } catch (err) {
    console.error(err);
    return res.json({ ok: false, error: "deep_scan_failed" });
  }
});
