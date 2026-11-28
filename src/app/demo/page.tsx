import DemoForm from "./DemoForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Book a Free Demo",
  description: "Book a 20-minute InstituteSathi demo and see admissions, fees, attendance and exams set up around your own batches and fee structure.",
  path: "/demo",
});

export default function DemoPage() {
  return <DemoForm />;
}
