// The facts about InstituteSathi, written once and used by the home page, the
// pricing page, the structured data and /llms.txt. Only put things here that the
// product really does: search engines and AI assistants repeat them as fact.

export type Faq = { question: string; answer: string };

export const WHAT_IT_IS =
  "InstituteSathi is web-based management software for coaching institutes, tuition classes and training academies in India. Admins, teachers, telecallers and students each log in to their own dashboard to handle admissions, fees, batches, attendance, assignments, online exams, leads and certificates.";

export const WHY_IT_EXISTS =
  "A typical coaching institute runs on a paper register for attendance, a notebook for fees, chat groups for notices, a spreadsheet for enquiries and a printer for certificates. InstituteSathi brings these into one place, so owners spend less time on follow-ups and paperwork and more time teaching.";

export const WHO_IT_IS_FOR =
  "It is for any institute in India that takes admissions, collects fees and runs batches, from a single-branch tuition class to a multi-course academy. Each institute gets a portal with its own logo, colour and link, and one institute never sees another's data.";

export const FEATURES: [string, string][] = [
  ["Online admissions", "A registration link per course that collects ID proof, a live photo, a signature and the fee."],
  ["Fee management", "Instalments, due dates, email reminders, receipts and online payment through the institute's own Razorpay account."],
  ["Batches and attendance", "Batch-wise attendance with a record for every student."],
  ["Assignments and study material", "Due dates that lock submissions automatically, plus study material and session recordings."],
  ["Online exams", "Online tests with results for teachers and students."],
  ["Syllabus tracking", "Teachers tick off topics and students see how far the course has progressed."],
  ["Lead management", "Inquiry forms, lead assignment to telecallers, follow-ups and conversion of a lead into a student."],
  ["Certificates", "Certificates on the institute's own template, each with a QR code that anyone can verify."],
  ["Role-based access", "Separate dashboards for admin, sub-admin, teacher, telecaller and student."],
  ["Student portfolio", "A public portfolio page that any student can create for ₹699 for 3 years, with or without an institute."],
];

export const HOME_FAQS: Faq[] = [
  {
    question: "What is InstituteSathi?",
    answer:
      "InstituteSathi is coaching institute management software for India. It puts admissions, fees, attendance, assignments, online exams, leads and certificates in one web dashboard, with separate logins for admins, teachers, telecallers and students.",
  },
  {
    question: "Who is InstituteSathi for?",
    answer:
      "Coaching classes, tuition centres and training institutes of any size in India that take admissions, collect fees and run batches.",
  },
  {
    question: "Does every institute get its own website?",
    answer:
      "Yes — every institute gets a branded portal at its own URL (e.g. institutesathi.com/your-institute-name/login), with its own logo and accent color shown alongside the InstituteSathi mark.",
  },
  {
    question: "Can students see their fee and assignment status without calling the office?",
    answer:
      "Yes — every student gets their own dashboard showing attendance, assignments (with due dates), study material and session recordings.",
  },
  {
    question: "How do assignment due dates work?",
    answer:
      "Teachers set a due date when creating an assignment; students can upload their work any time before it, and submission auto-locks once the deadline passes.",
  },
  {
    question: "Where are session recordings hosted, and are they safe from being shared elsewhere?",
    answer:
      "Recordings play through a custom in-dashboard player — students never see or click a raw external video link.",
  },
  {
    question: "Can we collect admission/registration fees online?",
    answer: "Yes — registration links can require an online payment via Razorpay before the account is activated.",
  },
  {
    question: "Does it work on a mobile phone?",
    answer:
      "Yes. InstituteSathi runs in the browser on phones, tablets and computers, and can be installed to the home screen like an app.",
  },
  {
    question: "How long does it take to set up?",
    answer: "Most institutes are live with their branding, batches and first students added within a day.",
  },
];

export const BILLING_FAQS: Faq[] = [
  {
    question: "Do you take a share of the fees we collect?",
    answer:
      "No. Each institute connects its own Razorpay account, so student fees go to you directly. You pay only the plan price.",
  },
  {
    question: "Is GST included in the price?",
    answer: "Prices are shown before GST. GST is added at checkout and shown on the invoice.",
  },
  {
    question: "What happens when the trial ends?",
    answer:
      "Your data stays. You can keep using what you have, but adding new students needs a paid plan until you subscribe.",
  },
  {
    question: "What happens if I go over my student limit?",
    answer: "You will be asked to move to a bigger plan before you can add more students. Nobody is removed.",
  },
  {
    question: "Can I change plans later?",
    answer: "Yes. Pick another plan from the Billing page in your dashboard whenever you like.",
  },
];
