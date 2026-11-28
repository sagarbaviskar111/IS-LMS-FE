import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// AI search and assistant crawlers, named so it is clear they are welcome. The
// last four also gather training data; remove them here to opt out of that.
const AI_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "CCBot",
];

// Dashboards need a login. Other private pages are marked "noindex" instead of
// being blocked here, because a crawler must open a page to see that mark.
const DISALLOW = ["/*/dashboard"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: DISALLOW },
      { userAgent: AI_BOTS, allow: "/", disallow: DISALLOW },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
