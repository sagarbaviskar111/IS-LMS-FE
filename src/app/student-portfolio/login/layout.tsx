import type { ReactNode } from "react";
import { NO_INDEX } from "@/lib/seo";

export const metadata = { title: "Portfolio Log In", robots: NO_INDEX };

export default function PortfolioLoginLayout({ children }: { children: ReactNode }) {
  return children;
}
