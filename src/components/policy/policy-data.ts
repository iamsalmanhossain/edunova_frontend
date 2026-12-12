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
  {
    id: "academic",
    title: "Academic & Attendance Policy",
    shortTitle: "Academic Policy",
    icon: BookOpen,
    badge: "BTEB & KIGPI",
    summary:
      "Academic workflows within bdEduNova strictly reflect Bangladesh Technical Education Board (BTEB) regulations and Kishoreganj Government Polytechnic Institute guidelines.",
    points: [
      {
        heading: "1. Shift & Department Scoping",
        detail:
          "Academic records are strictly scoped across our 4 accredited departments (CST, FOOD, ENT, RAC) and dual shifts (1st Shift Morning & 2nd Shift Day).",
      },
      {
        heading: "2. Attendance Compliance",
        detail:
          "Theory and practical attendance is recorded digitally per session. Students are expected to maintain the minimum BTEB-mandated attendance threshold to remain eligible for semester final examinations.",
      },
      {
        heading: "3. Assessment & Result Publication",
        detail:
          "Continuous assessment marks, class test scores, and final results published on the portal undergo faculty verification before becoming visible in student transcripts.",
      },
    ],
  },
  {
    id: "security",
    title: "Security, Access Control & Audit",
    shortTitle: "Security Policy",
    icon: Database,
    badge: "Enterprise Security",
    summary:
      "bdEduNova enforces strict role-based access control (RBAC), encrypted authentication, and continuous audit logging to protect institutional integrity.",
    points: [
      {
        heading: "1. Role-Based Access Control (RBAC)",
        detail:
          "Portal capabilities are strictly isolated by verified roles (Student, Teacher, Admin). Teachers can manage only their assigned shift and subjects, while administrative controls require Admin authorization.",
      },
      {
        heading: "2. Encrypted Sessions & Token Security",
        detail:
          "All API communications are encrypted over HTTPS with short-lived JWT access tokens, secure refresh rotation, and automatic session invalidation upon logout.",
      },
      {
        heading: "3. Immutable Audit Logging",
        detail:
          "Critical academic actions—including attendance submissions, class diary updates, marks entries, and administrative edits—are recorded with timestamps for institutional accountability.",
      },
    ],
  },
];

export const COMPLIANCE_HIGHLIGHTS: string[] = [
  "Strictly 4 BTEB-accredited departments: CST, FOOD, ENT & RAC.",
  "Zero commercial sale or external sharing of student records.",
  "Role-isolated access with encrypted JWT authentication.",
  "Full audit trail for attendance, diary & marks updates.",
];

export const POLICY_FAQS: PolicyFaqItem[] = [
  {
    question: "How can a student correct an error in attendance or marks?",
    answer:
      "Students should notify their respective subject instructor or Department Head within 7 days of publication. Verified corrections are logged in the institutional audit trail.",
  },
  {
    question: "Who has access to my academic and contact records?",
    answer:
      "Only authorized KIGPI administrators and instructors assigned to your department and shift can view relevant academic records.",
  },
  {
    question: "Are lecture notes and PDFs accessible after graduation?",
    answer:
      "Enrolled students retain access to their semester study materials and published transcripts throughout their active academic tenure at KIGPI.",
  },
];
