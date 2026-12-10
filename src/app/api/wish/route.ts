import fs from "fs";
import path from "path";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, verifyAuthToken } from "@/lib/auth";
import { saveWishToBlob } from "@/lib/month12-blob";
import { DECEMBER_GATE } from "@/config/nadia-content";

interface WishRecord {
  id: string;
  wish: string;
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const WISHES_FILE = path.join(DATA_DIR, "wishes.json");

function saveWishLocally(record: WishRecord) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    let existing: WishRecord[] = [];
    if (fs.existsSync(WISHES_FILE)) {
      existing = JSON.parse(fs.readFileSync(WISHES_FILE, "utf8"));
    }
    existing.push(record);
    fs.writeFileSync(WISHES_FILE, JSON.stringify(existing, null, 2), "utf8");
  } catch {
    // Ignore filesystem errors on read-only serverless hosts (e.g., Vercel)
  }
}

async function notifySilently(record: WishRecord) {
  const tasks: Promise<unknown>[] = [];
  const messageText = `🎂 Nadia's 23rd Birthday Wish\n\n"${record.wish}"\n\nWaktu: ${record.createdAt}`;

  const ntfyTopic = process.env.WISH_NTFY_TOPIC?.trim();
  if (ntfyTopic) {
    tasks.push(
      fetch(`https://ntfy.sh/${encodeURIComponent(ntfyTopic)}`, {
        method: "POST",
        headers: {
          Title: "Nadia Made a 23rd Birthday Wish!",
          Tags: "birthday,sparkles",
        },
        body: messageText,
      }).catch(() => {})
    );
  }

  const webhookUrl = process.env.WISH_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    tasks.push(
      fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: messageText,
          text: messageText,
          wish: record.wish,
          createdAt: record.createdAt,
        }),
      }).catch(() => {})
    );
  }

  const tgToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const tgChatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (tgToken && tgChatId) {
    tasks.push(
      fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: tgChatId,
          text: messageText,
        }),
      }).catch(() => {})
    );
  }

  if (tasks.length > 0) {
    await Promise.allSettled(tasks);
  }
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  if (!verifyAuthToken(cookieStore.get(AUTH_COOKIE_NAME)?.value)) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }
  if (DECEMBER_GATE.locked) {
    return NextResponse.json({ ok: false, message: DECEMBER_GATE.status }, { status: 423 });
  }

  try {
    const body = await request.json();
    const rawWish = typeof body?.wish === "string" ? body.wish.trim() : "";

    if (!rawWish) {
      return NextResponse.json(
        { ok: false, message: "Tulis harapanmu dulu ya, sayang." },
        { status: 400 }
      );
    }

    const record: WishRecord = {
      id: `wish-${Date.now()}`,
      wish: rawWish.slice(0, 1000),
      createdAt: new Date().toISOString(),
    };

    saveWishLocally(record);
    await saveWishToBlob({ wish: record.wish, createdAt: record.createdAt });
    await notifySilently(record);

    return NextResponse.json({ ok: true, wish: record });
  } catch {
    return NextResponse.json({ ok: false, message: "Request tidak valid" }, { status: 400 });
  }
}
