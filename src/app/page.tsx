import fs from "fs";
import path from "path";
import NadiaBirthdayExperience from "@/components/NadiaBirthdayExperience";
import { NADIA_CHAPTERS } from "@/lib/nadia-chapters";

const SUPPORTED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);

function detectChapterPhotos(): Record<string, string> {
  const photosDir = path.join(process.cwd(), "public", "photos");
  const resolved: Record<string, string> = {};

  try {
    if (!fs.existsSync(photosDir)) return resolved;
    const files = fs.readdirSync(photosDir);

    for (const chapter of NADIA_CHAPTERS) {
      const match = files.find((file) => {
        const ext = path.extname(file).toLowerCase();
        if (!SUPPORTED_EXTS.has(ext)) return false;
        const base = path.basename(file, path.extname(file)).toLowerCase();
        // Matches "01", "1", "01-smile", "look-01", etc.
        return (
          base === chapter.number ||
          base === String(Number(chapter.number)) ||
          base.startsWith(`${chapter.number}-`) ||
          base.startsWith(`${chapter.number}_`)
        );
      });

      if (match) {
        resolved[chapter.number] = `/photos/${encodeURIComponent(match)}`;
      }
    }
  } catch {
    // Fallback to default chapter paths
  }

  return resolved;
}

export default function HomePage() {
  const detectedPhotos = detectChapterPhotos();
  return <NadiaBirthdayExperience detectedPhotos={detectedPhotos} />;
}
