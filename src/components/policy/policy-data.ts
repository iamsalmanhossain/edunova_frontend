import type { ElementType } from "react";
import { Lock, Scale, BookOpen, Database } from "lucide-react";

export interface PolicyPoint {
  heading: string;
  detail: string;
}

export interface PolicySection {
  id: string;
  title: string;
  shortTitle: string;
  icon: ElementType;
  badge: string;
  summary: string;
  points: PolicyPoint[];
}

export interface PolicyFaqItem {
  question: string;
  answer: string;
}

export const POLICY_SECTIONS: PolicySection[] = [
  {
    id: "privacy",
    title: "Privacy & Student Data Protection",
    shortTitle: "Privacy Policy",
    icon: Lock,
    badge: "Data Governance",
    summary:
      "bdEduNova safeguards all personal, academic, and institutional records of students, faculty, and administrative staff at Kishoreganj Government Polytechnic Institute (KIGPI).",
    points: [
      {
        heading: "1. Information We Collect",
        detail:
          "We collect only verified institutional records required for academic operations, including full name, roll and registration numbers, department (CST, FOOD, ENT, RAC), shift (1st/2nd), attendance logs, examination marks, and official contact details.",
      },
      {
        heading: "2. Purpose of Data Processing",
        detail:
          "Collected data is strictly used for BTEB-aligned academic administration, digital attendance tracking, class diary publication, result generation, and institutional communication.",
      },
      {
        heading: "3. Zero Third-Party Commercial Sharing",
        detail:
          "Student and faculty data is never sold, rented, or disclosed to external advertisers or unauthorized third parties. Access is strictly scoped to authorized KIGPI roles.",
      },
    ],
  },
  {
    id: "terms",
    title: "Terms of Platform Usage",
    shortTitle: "Terms of Use",
    icon: Scale,
    badge: "Portal Rules",
    summary:
      "All students, instructors, and administrators accessing the bdEduNova web portal or mobile application agree to follow responsible digital conduct and institutional integrity standards.",
    points: [
      {
        heading: "1. Authorized Account Access",
        detail:
          "Each user is responsible for maintaining the confidentiality of their login credentials. Account sharing, impersonation, or unauthorized access attempts are strictly prohibited.",
      },
      {
        heading: "2. Academic Content & Lecture Materials",
        detail:
          "Lecture notes, PDFs, syllabi, and exam schedules uploaded by faculty members are intended solely for enrolled KIGPI students' educational use and may not be redistributed commercially.",
      },
      {
        heading: "3. Responsible Reporting",
        detail:
          "Any discrepancy in attendance, marks, or profile information must be reported promptly to the respective Department Head or Institute Registrar office.",
      },
    ],
  },
];
