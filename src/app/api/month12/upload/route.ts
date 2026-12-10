import fs from "fs";
import path from "path";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { del } from "@vercel/blob";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { AUTH_COOKIE_NAME, verifyAuthToken } from "@/lib/auth";
import { DECEMBER_GATE } from "@/config/nadia-content";
import {
  hasVercelBlobConfig,
  inferMediaKindFromPath,
  isValidMonth12Slot,
} from "@/lib/month12-blob";

const ALLOWED_MEDIA_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/heic",
  "image/heif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-m4v",
];

const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".gif",
  ".heic",
  ".heif",
  ".mp4",
  ".webm",
  ".mov",
  ".m4v",
]);

function sanitizeFilename(rawName: string): string {
  const ext = path.extname(rawName).toLowerCase();
  const base = path
    .basename(rawName, path.extname(rawName))
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const safeBase = base || "momen-12";
  const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : ".jpg";
  return `${Date.now()}-${safeBase}${safeExt}`;
}

async function getMonth12AccessError(): Promise<{ message: string; status: number } | null> {
  const cookieStore = await cookies();
  if (!verifyAuthToken(cookieStore.get(AUTH_COOKIE_NAME)?.value)) {
    return { message: "Unauthorized", status: 401 };
  }
  return DECEMBER_GATE.locked ? { message: DECEMBER_GATE.status, status: 423 } : null;
}

export async function GET() {
  const accessError = await getMonth12AccessError();
  if (accessError) {
    return NextResponse.json({ ok: false, message: accessError.message }, { status: accessError.status });
  }
  return NextResponse.json({
    ok: true,
    mode: hasVercelBlobConfig() ? "blob" : "local",
  });
}

// Client-upload token generation & webhook completion for @vercel/blob/client
export async function POST(request: Request) {
  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  // Browser token requests carry cookies; upload-completed webhooks are verified by Vercel signature.
  if (body?.type !== "blob.upload-completed") {
    const accessError = await getMonth12AccessError();
    if (accessError) {
      return NextResponse.json({ error: accessError.message }, { status: accessError.status });
    }
    if (!hasVercelBlobConfig()) {
      return NextResponse.json(
        { error: "BLOB_READ_WRITE_TOKEN belum diatur." },
        { status: 503 }
      );
    }
  }

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (
          pathname.includes("..") ||
          !/^months\/12\/(berdua|progress|makan)\/[a-zA-Z0-9._-]+$/.test(pathname)
        ) {
          throw new Error("Path upload hanya diperbolehkan untuk Bulan 12.");
        }

        return {
          allowedContentTypes: ALLOWED_MEDIA_TYPES,
          addRandomSuffix: true,
          maximumSizeInBytes: 250 * 1024 * 1024,
        };
      },
      onUploadCompleted: async () => {
        // UI refreshes state immediately via PutBlobResult + server list() on reload.
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message || "Gagal memproses upload Vercel Blob." },
      { status: 400 }
    );
  }
}

// Local filesystem fallback for development when BLOB_READ_WRITE_TOKEN is not set
export async function PUT(request: Request) {
  const accessError = await getMonth12AccessError();
  if (accessError) {
    return NextResponse.json({ ok: false, message: accessError.message }, { status: accessError.status });
  }

  if (hasVercelBlobConfig()) {
    return NextResponse.json(
      { ok: false, message: "Gunakan upload Vercel Blob untuk environment ini." },
      { status: 400 }
    );
  }

  if (process.env.VERCEL) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "BLOB_READ_WRITE_TOKEN belum diatur di Vercel. Buat Blob Store di dashboard Vercel lalu redeploy.",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const rawSlot = String(formData.get("slot") ?? "berdua");
    const file = formData.get("file");

    if (!isValidMonth12Slot(rawSlot)) {
      return NextResponse.json({ ok: false, message: "Kategori slot tidak valid." }, { status: 400 });
    }

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ ok: false, message: "File tidak ditemukan." }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext) && !file.type.startsWith("image/") && !file.type.startsWith("video/")) {
      return NextResponse.json(
        { ok: false, message: "Hanya mendukung file foto atau video." },
        { status: 400 }
      );
    }

    const targetDir = path.join(process.cwd(), "public", "months", "12", rawSlot);
    fs.mkdirSync(targetDir, { recursive: true });

    const filename = sanitizeFilename(file.name);
    const destPath = path.join(targetDir, filename);
    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(destPath, buffer);

    const url = `/months/12/${rawSlot}/${encodeURIComponent(filename)}`;
    return NextResponse.json({
      ok: true,
      url,
      pathname: `months/12/${rawSlot}/${filename}`,
      kind: inferMediaKindFromPath(filename),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: (err as Error).message || "Gagal menyimpan file lokal." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const accessError = await getMonth12AccessError();
  if (accessError) {
    return NextResponse.json({ ok: false, message: accessError.message }, { status: accessError.status });
  }

  try {
    const body = (await request.json()) as { src?: string };
    const src = typeof body?.src === "string" ? body.src.trim() : "";
    if (!src) {
      return NextResponse.json({ ok: false, message: "URL media kosong." }, { status: 400 });
    }

    if (src.startsWith("https://") && hasVercelBlobConfig()) {
      const parsed = new URL(src);
      if (
        !parsed.hostname.endsWith(".public.blob.vercel-storage.com") ||
        !parsed.pathname.includes("/months/12/")
      ) {
        return NextResponse.json(
          { ok: false, message: "Hanya media Bulan 12 di Vercel Blob yang bisa dihapus." },
          { status: 403 }
        );
      }
      await del(src);
      return NextResponse.json({ ok: true });
    }

    if (!process.env.VERCEL && src.startsWith("/months/12/")) {
      const month12Root = path.resolve(process.cwd(), "public", "months", "12");
      const relPart = decodeURIComponent(src.slice("/months/12/".length));
      const targetPath = path.resolve(month12Root, relPart);
      if (!targetPath.startsWith(month12Root + path.sep)) {
        return NextResponse.json({ ok: false, message: "Path tidak valid." }, { status: 403 });
      }
      if (fs.existsSync(targetPath) && fs.statSync(targetPath).isFile()) {
        fs.unlinkSync(targetPath);
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json(
      { ok: false, message: "Media ini tidak dapat dihapus dari aplikasi." },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: (err as Error).message || "Gagal menghapus media." },
      { status: 500 }
    );
  }
}
