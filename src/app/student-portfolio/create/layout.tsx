import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Create Your Student Portfolio",
  description: "Fill in your education, projects, experience and skills to publish a student portfolio page with its own shareable link. ₹699 for 3 years.",
  path: "/student-portfolio/create",
});

export default function PortfolioCreateLayout({ children }: { children: ReactNode }) {
  return children;
}
