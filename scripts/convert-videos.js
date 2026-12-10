// Convert every .mov/.MOV/.m4v under public/months into a web-friendly H.264 MP4 (muted-safe, faststart)
// Usage: node scripts/convert-videos.js [monthNumber]
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const ffmpeg = require("ffmpeg-static");

const root = path.join(__dirname, "..", "public", "months");
const onlyMonth = process.argv[2];

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const targetDir = onlyMonth ? path.join(root, onlyMonth.padStart(2, "0")) : root;
const videos = walk(targetDir).filter((f) => /\.(mov|m4v)$/i.test(f));

for (const src of videos) {
  const dst = src.replace(/\.(mov|m4v)$/i, ".mp4");
  console.log(`Converting ${path.relative(root, src)} -> ${path.basename(dst)}`);
  const r = spawnSync(
    ffmpeg,
    [
      "-y",
      "-i", src,
      "-vf", "scale='min(1080,iw)':-2",
      "-c:v", "libx264",
      "-preset", "medium",
      "-crf", "26",
      "-pix_fmt", "yuv420p",
      "-c:a", "aac",
      "-b:a", "128k",
      "-movflags", "+faststart",
      dst,
    ],
    { stdio: ["ignore", "ignore", "pipe"] }
  );
  if (r.status === 0) {
    fs.unlinkSync(src);
    const mb = (fs.statSync(dst).size / 1024 / 1024).toFixed(1);
    console.log(`  OK (${mb} MB)`);
  } else {
    console.error(`  FAILED: ${r.stderr.toString().split("\n").slice(-5).join("\n")}`);
  }
}

if (videos.length === 0) console.log("No .mov/.m4v files found.");
