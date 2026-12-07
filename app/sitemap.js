import { getSiteUrl } from "@/lib/site";

const PUBLIC_PATHS = [
  "",
  "/test",
  "/daily-challenge",
  "/leaderboard",
  "/tips",
  "/about",
  "/contact",
];

export default function sitemap() {
  const base = getSiteUrl();
  return PUBLIC_PATHS.map((path) => ({
    url: new URL(path, base).toString(),
    changeFrequency: path === "" || path === "/daily-challenge" ? "daily" : "weekly",
    priority: path === "" ? 1 : path === "/test" || path === "/daily-challenge" ? 0.8 : 0.6,
  }));
}
