import { db } from "../config/firebase";

export type PlatformId =
  | "trendyol"
  | "hepsiburada"
  | "n11"
  | "amazon"
  | "shopier"
  | "shopify"
  | "ideasoft"
  | "ikas"
  | "ciceksepeti"
  | "pttavm";

export type PackageType = "single" | "multi";

export interface Shop {
  id: string;
  name: string;
  packageType: PackageType;
  mainPlatform: PlatformId;
  enabledPlatforms: PlatformId[];
  [key: string]: any; // ekstra alanlar için
}

export async function getShopById(shopId: string): Promise<Shop | null> {
  const snap = await db.collection("shops").doc(shopId).get();
  if (!snap.exists) return null;

  const data = snap.data() || {};

  const packageType = (data.packageType as PackageType) || "single";
  const mainPlatform = (data.mainPlatform as PlatformId) || "trendyol";
  const enabledPlatforms =
    (data.enabledPlatforms as PlatformId[]) || [mainPlatform];

  return {
    id: snap.id,
    name: (data.name as string) || "",
    packageType,
    mainPlatform,
    enabledPlatforms,
    ...data,
  };
}
