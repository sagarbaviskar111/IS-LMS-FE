import type { ReactNode } from "react";
import { NO_INDEX } from "@/lib/seo";

export const metadata = { robots: NO_INDEX };

export default function InstituteLayout({ children }: { children: ReactNode }) {
  return children;
}
