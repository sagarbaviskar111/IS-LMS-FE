import type { PricingPlan, PricingSettings } from "@/app/PricingCards";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

// Plans and prices come from the superadmin's billing settings. Returns null when
// they can't be loaded, so callers show nothing rather than stale numbers.
export async function loadPlans(): Promise<{ plans: PricingPlan[]; settings: PricingSettings } | null> {
  try {
    const res = await fetch(`${API_URL}/api/billing/plans`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const data = (await res.json()) as { plans?: PricingPlan[]; settings?: PricingSettings };
    if (!data.settings || !data.plans) return null;
    if (data.settings.pricingMode === "plan" && data.plans.length === 0) return null;
    return { plans: data.plans, settings: data.settings };
  } catch {
    return null;
  }
}
