import { loadPlans } from "@/lib/plans";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/seo";
import { BILLING_FAQS, FEATURES, HOME_FAQS, WHAT_IT_IS, WHO_IT_IS_FOR, WHY_IT_EXISTS } from "@/lib/seoContent";

// /llms.txt: a plain-text summary of the site for AI assistants (llmstxt.org).
// Rebuilt at most once a minute so prices match the pricing page.
export const revalidate = 60;

const inr = (n: number) => `INR ${Math.round(n).toLocaleString("en-IN")}`;

// Plan feature bullets are free text typed by the superadmin, so only names,
// prices and student limits are repeated here.
async function pricingLines(): Promise<string[]> {
  const data = await loadPlans();
  if (!data) return [`Current prices: ${SITE_URL}/pricing`];
  const { plans, settings } = data;
  const lines =
    settings.pricingMode === "per_student"
      ? [`- ${inr(settings.perStudentPrice)} per student per month, billed for at least ${settings.perStudentMin} students.`]
      : plans.map((p) => {
          const limit = p.studentLimit > 0 ? `up to ${p.studentLimit.toLocaleString("en-IN")} students` : "unlimited students";
          const price =
            p.priceMonthly <= 0 && p.priceYearly <= 0 ? "free" : `${inr(p.priceMonthly)} per month or ${inr(p.priceYearly)} per year`;
          return `- ${p.name}: ${price}, ${limit}.`;
        });
  if (settings.trialDays > 0) lines.push(`- Free trial: ${settings.trialDays} days, no card needed.`);
  if (settings.gstPercent > 0) lines.push(`- Prices exclude ${settings.gstPercent}% GST.`);
  lines.push("- InstituteSathi takes 0% of the student fees; they go to the institute's own Razorpay account.");
  lines.push(`- Details: ${SITE_URL}/pricing`);
  return lines;
}

export async function GET() {
  const text = [
    "# InstituteSathi",
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    "## What it is",
    "",
    WHAT_IT_IS,
    "",
    "## Why it exists",
    "",
    WHY_IT_EXISTS,
    "",
    "## Who it is for",
    "",
    WHO_IT_IS_FOR,
    "",
    "## Features",
    "",
    ...FEATURES.map(([name, description]) => `- ${name}: ${description}`),
    "",
    "## Pricing",
    "",
    ...(await pricingLines()),
    "",
    "## Frequently asked questions",
    "",
    ...[...HOME_FAQS, ...BILLING_FAQS].flatMap((f) => [`### ${f.question}`, "", f.answer, ""]),
    "## Pages",
    "",
    `- [Home](${SITE_URL}/): product overview`,
    `- [Pricing](${SITE_URL}/pricing): plans and billing questions`,
    `- [Start free trial](${SITE_URL}/get-started): set up an institute`,
    `- [Book a demo](${SITE_URL}/demo): 20-minute walkthrough`,
    `- [Student portfolio](${SITE_URL}/student-portfolio): portfolio page for students, ₹699 for 3 years`,
    `- [About](${SITE_URL}/about)`,
    `- [Contact](${SITE_URL}/contact)`,
    `- [Privacy Policy](${SITE_URL}/privacy)`,
    `- [Terms of Service](${SITE_URL}/terms)`,
    `- [Refund Policy](${SITE_URL}/refund-policy)`,
    "",
  ].join("\n");

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
