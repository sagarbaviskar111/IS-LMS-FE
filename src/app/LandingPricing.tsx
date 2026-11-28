import Link from "next/link";
import sharedStyles from "./landing.module.css";
import styles from "./LandingPricing.module.css";
import PricingCards from "./PricingCards";
import { loadPlans } from "@/lib/plans";

// The section is hidden when plans can't be loaded.
export default async function LandingPricing({ standalone = false }: { standalone?: boolean }) {
  const data = await loadPlans();
  const Heading = standalone ? "h1" : "h2";
  if (!data) return null;
  return (
    <section id="pricing" className={standalone ? sharedStyles.section : sharedStyles.sectionAlt}>
      <div className={sharedStyles.container}>
        <div className={sharedStyles.sectionHead}>
          <span className={sharedStyles.eyebrow}>Pricing</span>
          <Heading className={sharedStyles.sectionTitle}>Simple pricing, no cut from your fees</Heading>
          <p className={sharedStyles.sectionSubtitle}>
            Student fees go straight to your own Razorpay account. We charge 0% on them. You only pay the plan below.
          </p>
        </div>
        <PricingCards plans={data.plans} settings={data.settings} />
        <p className={styles.demoLine}>
          Not sure which plan fits? <Link href="/demo">Book a 20-minute demo</Link> and we will go through it with you.
        </p>
      </div>
    </section>
  );
}
