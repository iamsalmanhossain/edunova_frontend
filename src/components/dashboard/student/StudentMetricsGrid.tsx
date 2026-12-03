"use client";

import React from "react";
import Link from "next/link";
import { Clock, Award, Building2, GraduationCap, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export interface StudentMetricsProps {
  attendanceRate?: string;
  cgpa?: string;
  academicCgpa?: string;
  departmentCode?: string;
  enrolledSubjectsCount?: number;
  currentSemester?: number;
  rollNo?: string;
  registrationNo?: string;
}

export default function StudentMetricsGrid({
  attendanceRate = "0.0%",
  cgpa = "0.00",
  academicCgpa = "0.00",
  departmentCode = "N/A",
  enrolledSubjectsCount = 0,
  currentSemester = 1,
  rollNo = "N/A",
  registrationNo = "N/A",
}: StudentMetricsProps) {
  // 1. Dynamic Attendance Standing Calculation
  const numericRate =
    typeof attendanceRate === "string"
      ? parseFloat(attendanceRate.replace("%", "")) || 0
      : Number(attendanceRate) || 0;

  let attendanceStatusText = "No records yet";
  let attendanceDotClass = "bg-gray-400";
  let attendanceTextColor = "text-[#5a6b62]";

  if (numericRate >= 75) {
    attendanceStatusText = "Good standing (≥75%)";
    attendanceDotClass = "bg-emerald-500";
    attendanceTextColor = "text-emerald-700";
  } else if (numericRate > 0) {
    attendanceStatusText = "Low attendance (<75%)";
    attendanceDotClass = "bg-rose-500";
    attendanceTextColor = "text-rose-600";
  }

  // 2. Dynamic Merit / CGPA Standing
  const getCgpaMeta = (val: string) => {
    const num = parseFloat(val) || 0;
    if (num >= 3.75) return { text: "First Class / Honors", dot: "bg-[#c48b28]" };
    if (num >= 3.0) return { text: "Good Academic Record", dot: "bg-emerald-500" };
    if (num > 0) return { text: "Active Passing Grade", dot: "bg-teal-600" };
    return { text: "Awaiting evaluations", dot: "bg-[#c48b28]" };
  };

  const probidhanMeta = getCgpaMeta(cgpa);
  const academicMeta = getCgpaMeta(academicCgpa);

  const cards = [
    {
      title: "CGPA",
      value: cgpa,
      unit: "/ 4.00",
      subtitle: probidhanMeta.text,
      subtitleColor: "text-[#5a6b62]",
      accentDot: probidhanMeta.dot,
      href: "/dashboard/student/cgpa",
      icon: Award,
      iconBg: "bg-amber-500/10 text-amber-800 border-amber-500/20",
    },
  return null;
}
