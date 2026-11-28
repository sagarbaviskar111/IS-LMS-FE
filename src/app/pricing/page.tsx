import LandingNav from "../LandingNav";
import LandingPricing from "../LandingPricing";
import SiteFooter from "@/components/SiteFooter";
import sharedStyles from "../landing.module.css";
import styles from "../LandingPricing.module.css";
import JsonLd from "@/components/JsonLd";
import { loadPlans } from "@/lib/plans";
import { pageMetadata } from "@/lib/seo";
import { BILLING_FAQS } from "@/lib/seoContent";
import { faqSchema, organizationSchema, softwareSchema } from "@/lib/structuredData";

export const metadata = pageMetadata({
  title: "Pricing – Coaching Management Software Plans",
  description:
    "InstituteSathi pricing for coaching institutes: monthly and yearly plans by student count, free trial with no card, and 0% cut from the fees you collect.",
  path: "/pricing",
  keywords: ["coaching management software price", "institute software pricing India", "fee management software cost"],
});

export default async function PricingPage() {
  const plans = await loadPlans();
  return (
    <div className={sharedStyles.page}>
      <JsonLd graph={[organizationSchema(), softwareSchema(plans), faqSchema(BILLING_FAQS)]} />
      <LandingNav />
      <LandingPricing standalone />
      <section className={sharedStyles.section}>
        <div className={sharedStyles.container}>
          <div className={styles.faq}>
            <h2>Billing questions</h2>
            {BILLING_FAQS.map((f) => (
              <details key={f.question}>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
