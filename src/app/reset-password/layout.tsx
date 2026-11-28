import type { ReactNode } from "react";
import { NO_INDEX } from "@/lib/seo";

export const metadata = { title: "Reset Password", robots: NO_INDEX };

export default function ResetPasswordLayout({ children }: { children: ReactNode }) {
  return children;
}
