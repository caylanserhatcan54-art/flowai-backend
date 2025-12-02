import { Router } from "express";
import { db } from "../config/firebase-admin";

export const fsFullScanRouter = Router();

async function deepScan(path: string, ref: FirebaseFirestore.CollectionReference, result: string[]) {
  const docs = await ref.get();

  for (const doc of docs.docs) {
    const docPath = `${path}/${doc.id}`;
    result.push(docPath);

    const subs = await doc.ref.listCollections();
    for (const s of subs) {
      await deepScan(`${docPath}/${s.id}`, s, result);
    }
  }
}

fsFullScanRouter.get("/full", async (req, res) => {
  try {
    let result: string[] = [];
    const roots = await db.listCollections();

    for (const col of roots) {
      await deepScan(col.id, col, result);
    }

    return res.json({
      ok: true,
      paths: result
    });
  } catch (err) {
    console.error(err);
    res.json({ ok: false, error: "scan_failed" });
  }
});
