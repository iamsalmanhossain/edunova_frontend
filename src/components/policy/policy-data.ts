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
];
