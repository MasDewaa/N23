import fs from "fs";
import path from "path";
import { cookies } from "next/headers";
import NadiaBirthdayExperience from "@/components/NadiaBirthdayExperience";
import PasscodeGate from "@/components/PasscodeGate";
import { AUTH_COOKIE_NAME, verifyAuthToken } from "@/lib/auth";
import {
  hasVercelBlobConfig,
  listMonth12BlobMedia,
  loadWishFromBlob,
} from "@/lib/month12-blob";
import {
  DECEMBER_GATE,
  ManualPhotoEntry,
  MediaAsset,
  MonthMediaBundle,
  NADIA_CHAPTERS,
  isChapterLocked,
} from "@/config/nadia-content";

const IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const VIDEO_EXTS = new Set([".mp4", ".webm", ".mov", ".m4v"]);

function inferKind(src: string, explicit?: "image" | "video"): "image" | "video" {
  if (explicit) return explicit;
  const ext = path.extname(src.split("?")[0]).toLowerCase();
  return VIDEO_EXTS.has(ext) ? "video" : "image";
}

function toMediaAsset(urlPrefix: string, file: string, index: number, caption?: string): MediaAsset | null {
  const ext = path.extname(file).toLowerCase();
  if (IMAGE_EXTS.has(ext)) {
    return {
      src: `${urlPrefix}/${encodeURIComponent(file)}`,
      kind: "image",
      label: String(index + 1).padStart(2, "0"),
      caption,
    };
  }
  if (VIDEO_EXTS.has(ext)) {
    return {
      src: `${urlPrefix}/${encodeURIComponent(file)}`,
      kind: "video",
      label: String(index + 1).padStart(2, "0"),
      caption,
    };
  }
  return null;
}

function resolveManualPhotos(entries: ManualPhotoEntry[], fallbackCaption?: string): MediaAsset[] {
  return entries.map((entry, idx) => {
    if (typeof entry === "string") {
      return {
        src: entry,
        kind: inferKind(entry),
        label: String(idx + 1).padStart(2, "0"),
        caption: fallbackCaption,
      };
    }
    return {
      src: entry.src,
      kind: inferKind(entry.src, entry.kind),
      label: String(idx + 1).padStart(2, "0"),
      caption: entry.caption ?? fallbackCaption,
    };
  });
}

function readMediaDir(
  dirPath: string,
  urlPrefix: string,
  defaultCaption?: string,
  deletable = false
): MediaAsset[] {
  try {
    if (!fs.existsSync(dirPath)) return [];
    const files = fs
      .readdirSync(dirPath)
      .filter((f) => fs.statSync(path.join(dirPath, f)).isFile())
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    const list: MediaAsset[] = [];
    for (const f of files) {
      const asset = toMediaAsset(urlPrefix, f, list.length, defaultCaption);
      if (asset) {
        if (deletable) asset.deletable = true;
        list.push(asset);
      }
    }
    return list;
  } catch {
    return [];
  }
}

async function detectAllMedia(): Promise<{
  detectedPhotos: Record<string, MediaAsset>;
  monthMedia: Record<string, MonthMediaBundle>;
}> {
  const photosDir = path.join(process.cwd(), "public", "photos");
  const monthsDir = path.join(process.cwd(), "public", "months");

  const detectedPhotos: Record<string, MediaAsset> = {};
  const monthMedia: Record<string, MonthMediaBundle> = {};

  const flatPhotoFiles = fs.existsSync(photosDir)
    ? fs.readdirSync(photosDir).filter((f) => fs.statSync(path.join(photosDir, f)).isFile())
    : [];

  const month12Blobs = !DECEMBER_GATE.locked && hasVercelBlobConfig()
    ? await listMonth12BlobMedia({
        progress: NADIA_CHAPTERS.find((c) => c.number === "12")?.catalog.progress.caption,
        berdua: NADIA_CHAPTERS.find((c) => c.number === "12")?.catalog.berdua.caption,
        makan: NADIA_CHAPTERS.find((c) => c.number === "12")?.catalog.makan.caption,
      })
    : null;

  for (const chapter of NADIA_CHAPTERS) {
    const num = chapter.number;
    if (isChapterLocked(num)) continue;

    const monthPath = path.join(monthsDir, num);
    const allowLocalDelete = num === "12" && !hasVercelBlobConfig();

    const localProgress =
      chapter.catalog.progress.photos.length > 0
        ? resolveManualPhotos(chapter.catalog.progress.photos, chapter.catalog.progress.caption)
        : readMediaDir(
            path.join(monthPath, "progress"),
            `/months/${num}/progress`,
            chapter.catalog.progress.caption,
            allowLocalDelete
          );

    const localBerdua =
      chapter.catalog.berdua.photos.length > 0
        ? resolveManualPhotos(chapter.catalog.berdua.photos, chapter.catalog.berdua.caption)
        : readMediaDir(
            path.join(monthPath, "berdua"),
            `/months/${num}/berdua`,
            chapter.catalog.berdua.caption,
            allowLocalDelete
          );

    const localMakan =
      chapter.catalog.makan.photos.length > 0
        ? resolveManualPhotos(chapter.catalog.makan.photos, chapter.catalog.makan.caption)
        : readMediaDir(
            path.join(monthPath, "makan"),
            `/months/${num}/makan`,
            chapter.catalog.makan.caption,
            allowLocalDelete
          );

    const relabel = (items: MediaAsset[]) =>
      items.map((item, idx) => ({ ...item, label: String(idx + 1).padStart(2, "0") }));

    const progress =
      num === "12" && month12Blobs
        ? relabel([...localProgress, ...month12Blobs.progress])
        : localProgress;
    const berdua =
      num === "12" && month12Blobs
        ? relabel([...localBerdua, ...month12Blobs.berdua])
        : localBerdua;
    const makan =
      num === "12" && month12Blobs
        ? relabel([...localMakan, ...month12Blobs.makan])
        : localMakan;

    const rootCovers = readMediaDir(monthPath, `/months/${num}`);

    let flatCover: MediaAsset | undefined;
    const flatMatch = flatPhotoFiles.find((file) => {
      const ext = path.extname(file).toLowerCase();
      if (!IMAGE_EXTS.has(ext) && !VIDEO_EXTS.has(ext)) return false;
      const base = path.basename(file, path.extname(file)).toLowerCase();
      return (
        base === num ||
        base === String(Number(num)) ||
        base.startsWith(`${num}-`) ||
        base.startsWith(`${num}_`)
      );
    });
    if (flatMatch) {
      flatCover = toMediaAsset("/photos", flatMatch, 0) ?? undefined;
    }

    const manualCover: MediaAsset | undefined = chapter.coverPhoto.trim()
      ? {
          src: chapter.coverPhoto.trim(),
          kind: inferKind(chapter.coverPhoto.trim()),
          label: "01",
        }
      : undefined;

    const cover = manualCover ?? rootCovers[0] ?? berdua[0] ?? progress[0] ?? makan[0] ?? flatCover;

    monthMedia[num] = {
      cover,
      progress,
      berdua,
      makan,
    };

    if (cover) {
      detectedPhotos[num] = cover;
    }
  }

  return { detectedPhotos, monthMedia };
}

export default async function HomePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  const isAuthenticated = verifyAuthToken(token);

  if (!isAuthenticated) {
    return <PasscodeGate />;
  }

  const [{ detectedPhotos, monthMedia }, initialWish] = await Promise.all([
    detectAllMedia(),
    DECEMBER_GATE.locked ? null : loadWishFromBlob(),
  ]);
  const uploadMode = hasVercelBlobConfig() ? "blob" : "local";

  return (
    <NadiaBirthdayExperience
      detectedPhotos={detectedPhotos}
      monthMedia={monthMedia}
      uploadMode={uploadMode}
      blobMissingOnVercel={Boolean(process.env.VERCEL && !hasVercelBlobConfig())}
      initialWish={initialWish ?? undefined}
    />
  );
}
