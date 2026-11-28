import type { ReactNode } from "react";
import { NO_INDEX } from "@/lib/seo";

export const metadata = { title: "Registration", robots: NO_INDEX };

export default function RegisterLayout({ children }: { children: ReactNode }) {
  return children;
}
