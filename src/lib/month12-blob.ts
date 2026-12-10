import { get, list, put } from "@vercel/blob";
import type { CatalogSlotKey, MediaAsset } from "@/config/nadia-content";

export const MONTH12_BLOB_PREFIX = "months/12/";
export const WISH_BLOB_PATHNAME = "wishes/latest.json";

export const VALID_MONTH12_SLOTS: CatalogSlotKey[] = ["berdua", "progress", "makan"];

const VIDEO_EXTS = new Set([".mp4", ".webm", ".mov", ".m4v"]);

export function hasVercelBlobConfig(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export function isValidMonth12Slot(value: string): value is CatalogSlotKey {
  return VALID_MONTH12_SLOTS.includes(value as CatalogSlotKey);
}

export function inferMediaKindFromPath(srcOrName: string): "image" | "video" {
  const clean = srcOrName.split("?")[0].toLowerCase();
  const dot = clean.lastIndexOf(".");
  const ext = dot >= 0 ? clean.slice(dot) : "";
  return VIDEO_EXTS.has(ext) ? "video" : "image";
}

export async function listMonth12BlobMedia(
  slotCaptions: Partial<Record<CatalogSlotKey, string>> = {}
): Promise<Record<CatalogSlotKey, MediaAsset[]>> {
  const grouped: Record<CatalogSlotKey, MediaAsset[]> = {
    progress: [],
    berdua: [],
    makan: [],
  };

  if (!hasVercelBlobConfig()) {
    return grouped;
  }

  try {
    const result = await list({ prefix: MONTH12_BLOB_PREFIX, limit: 200 });
    const sorted = [...result.blobs].sort(
      (a, b) => new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime()
    );

    for (const blob of sorted) {
      // Expected pathname: months/12/<slot>/<filename>
      const rest = blob.pathname.slice(MONTH12_BLOB_PREFIX.length);
      const slashIdx = rest.indexOf("/");
      if (slashIdx <= 0) continue;
      const slot = rest.slice(0, slashIdx);
      if (!isValidMonth12Slot(slot)) continue;

      const listForSlot = grouped[slot];
      listForSlot.push({
        src: blob.url,
        kind: inferMediaKindFromPath(blob.pathname),
        label: String(listForSlot.length + 1).padStart(2, "0"),
        caption: slotCaptions[slot],
        deletable: true,
      });
    }
  } catch (err) {
    console.error("[N23] Failed to list Month 12 blobs:", err);
  }

  return grouped;
}

export async function saveWishToBlob(record: {
  wish: string;
  createdAt: string;
}): Promise<boolean> {
  if (!hasVercelBlobConfig()) return false;
  try {
    await put(WISH_BLOB_PATHNAME, JSON.stringify(record, null, 2), {
      access: "public",
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });
    return true;
  } catch (err) {
    console.error("[N23] Failed to save wish to Vercel Blob:", err);
    return false;
  }
}

export async function loadWishFromBlob(): Promise<string | null> {
  if (!hasVercelBlobConfig()) return null;
  try {
    const res = await get(WISH_BLOB_PATHNAME, { access: "public", useCache: false });
    if (!res || res.statusCode !== 200 || !res.stream) return null;
    const text = await new Response(res.stream).text();
    const parsed = JSON.parse(text) as { wish?: string };
    return typeof parsed.wish === "string" && parsed.wish.trim() ? parsed.wish.trim() : null;
  } catch {
    return null;
  }
}
