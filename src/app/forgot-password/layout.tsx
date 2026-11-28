import type { ReactNode } from "react";
import { NO_INDEX } from "@/lib/seo";

export const metadata = { title: "Forgot Password", robots: NO_INDEX };

export default function ForgotPasswordLayout({ children }: { children: ReactNode }) {
  return children;
}
