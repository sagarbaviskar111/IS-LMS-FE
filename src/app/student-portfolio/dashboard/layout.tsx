import type { ReactNode } from "react";
import { NO_INDEX } from "@/lib/seo";

export const metadata = { title: "My Portfolio", robots: NO_INDEX };

export default function PortfolioDashboardLayout({ children }: { children: ReactNode }) {
  return children;
}
