import SignupShared from "./SignupShared";
import { NO_INDEX } from "@/lib/seo";

export const metadata = { title: "Student Sign Up", robots: NO_INDEX };

export default function SignupPage() {
  return <SignupShared institute={null} basePath="" />;
}
