import GetStarted from "./GetStarted";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Start Your Free Trial",
  description: "Set up your coaching institute on InstituteSathi: add your institute name and logo, create batches, add students and start your free trial. No card needed.",
  path: "/get-started",
});

export default function GetStartedPage() {
  return <GetStarted />;
}
