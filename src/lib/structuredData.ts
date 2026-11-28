import type { PricingPlan, PricingSettings } from "@/app/PricingCards";
import { SITE } from "./siteInfo";
import { SITE_DESCRIPTION, SITE_URL } from "./seo";
import { FEATURES, Faq } from "./seoContent";

// schema.org data (JSON-LD). It must match what the page visibly says.

// Company details that are still "[placeholders]" are left out.
const filled = (value: string) => (value.includes("[") ? undefined : value);

const ORG_ID = `${SITE_URL}/#organization`;

export const organizationSchema = () => ({
  "@type": "Organization",
  "@id": ORG_ID,
  name: SITE.name,
  legalName: filled(SITE.legalName),
  url: SITE_URL,
  logo: `${SITE_URL}/icons/icon-512.png`,
  description: SITE_DESCRIPTION,
  email: filled(SITE.supportEmail),
  telephone: filled(SITE.phone),
});

export const websiteSchema = () => ({
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE.name,
  url: SITE_URL,
  inLanguage: "en-IN",
  publisher: { "@id": ORG_ID },
});

const offers = (data: { plans: PricingPlan[]; settings: PricingSettings }) => {
  const { plans, settings } = data;
  const offer = (name: string, price: number, unit: string) => ({
    "@type": "Offer",
    name,
    url: `${SITE_URL}/pricing`,
    priceCurrency: "INR",
    price,
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      priceCurrency: "INR",
      price,
      unitText: unit,
      valueAddedTaxIncluded: settings.gstPercent <= 0,
    },
  });
  if (settings.pricingMode === "per_student") {
    return [offer("Per student", settings.perStudentPrice, "per student per month")];
  }
  return plans.flatMap((p) => [
    ...(p.priceMonthly > 0 ? [offer(`${p.name} (monthly)`, p.priceMonthly, "per month")] : []),
    ...(p.priceYearly > 0 ? [offer(`${p.name} (yearly)`, p.priceYearly, "per year")] : []),
  ]);
};

export const softwareSchema = (data: { plans: PricingPlan[]; settings: PricingSettings } | null) => ({
  "@type": "SoftwareApplication",
  "@id": `${SITE_URL}/#software`,
  name: SITE.name,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Coaching institute management software",
  operatingSystem: "Web browser",
  inLanguage: "en-IN",
  areaServed: { "@type": "Country", name: "India" },
  audience: { "@type": "BusinessAudience", audienceType: "Coaching institutes, tuition classes and training academies" },
  featureList: FEATURES.map(([name, text]) => `${name}: ${text}`),
  screenshot: `${SITE_URL}/landing/demo-batches.jpg`,
  offers: data ? offers(data) : undefined,
  publisher: { "@id": ORG_ID },
});

export const faqSchema = (faqs: Faq[]) => ({
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.answer },
  })),
});
