import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Only public pages meant to appear in search. Add every new public page here.
const PAGES: [path: string, priority: number][] = [
  ["/", 1],
  ["/pricing", 0.9],
  ["/demo", 0.8],
  ["/get-started", 0.8],
  ["/student-portfolio", 0.7],
  ["/student-portfolio/create", 0.5],
  ["/about", 0.6],
  ["/contact", 0.5],
  ["/careers", 0.3],
  ["/privacy", 0.2],
  ["/terms", 0.2],
  ["/refund-policy", 0.2],
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(([path, priority]) => ({ url: `${SITE_URL}${path === "/" ? "" : path}`, priority }));
}
