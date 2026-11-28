import type { Metadata } from "next";
import { SITE } from "./siteInfo";

// One place for everything search engines and AI assistants read about the site.
export const SITE_URL = "https://institutesathi.com";

export const SITE_TITLE = "InstituteSathi – Coaching Institute Management Software";

export const SITE_DESCRIPTION =
  "Coaching institute management software for India: admissions, fees with email reminders, attendance, online exams, leads and certificates in one dashboard.";

export const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "InstituteSathi – coaching institute management software for India",
};

export const NO_INDEX: Metadata["robots"] = { index: false, follow: false };

type PageSeo = {
  // Without the brand name; the root layout appends "| InstituteSathi".
  title: string;
  description: string;
  // Path from the site root, e.g. "/pricing".
  path: string;
  keywords?: string[];
  // For the home page, whose title already carries the brand.
  absoluteTitle?: boolean;
};

// Next.js replaces (does not merge) openGraph and twitter between segments, so
// every public page builds the complete set here.
export function pageMetadata({ title, description, path, keywords, absoluteTitle }: PageSeo): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: SITE.name,
      url: path,
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [OG_IMAGE.url] },
  };
}
