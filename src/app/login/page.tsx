import LoginForm from "./LoginForm";
import { NO_INDEX } from "@/lib/seo";

export const metadata = { title: "Log In", robots: NO_INDEX };

export default function LoginPage() {
  return <LoginForm institute={null} basePath="" />;
}
