import LandingNav from "./LandingNav";
import LandingHero from "./LandingHero";
import LandingServices from "./LandingServices";
import LandingShowcase from "./LandingShowcase";
import LandingAbout from "./LandingAbout";
import LandingPricing from "./LandingPricing";
import LandingTestimonials from "./LandingTestimonials";
import JsonLd from "@/components/JsonLd";
import { loadPlans } from "@/lib/plans";
import { pageMetadata, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/seo";
import { HOME_FAQS } from "@/lib/seoContent";
import { faqSchema, organizationSchema, softwareSchema, websiteSchema } from "@/lib/structuredData";
import styles from "./landing.module.css";

export const metadata = pageMetadata({
  title: SITE_TITLE,
  absoluteTitle: true,
  description: SITE_DESCRIPTION,
  path: "/",
  keywords: [
    "coaching institute management software",
    "coaching class management software India",
    "tuition management software",
    "fee management software for coaching",
    "student attendance software",
    "institute CRM and lead management",
    "online exam software for coaching",
    "certificate verification software",
  ],
});

export default async function Home() {
  const plans = await loadPlans();
  return (
    <div className={styles.page}>
      <JsonLd graph={[organizationSchema(), websiteSchema(), softwareSchema(plans), faqSchema(HOME_FAQS)]} />
      <LandingNav />
      <LandingHero />
      <LandingServices />
      <LandingShowcase />
      <LandingAbout />
      <LandingPricing />
      <LandingTestimonials />
    </div>
  );
}
