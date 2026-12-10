const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

export const siteUrl = new URL(
  "/",
  process.env.SITE_URL?.trim() || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000"),
);
