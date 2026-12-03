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
    {
      title: "Academic CGPA",
      value: academicCgpa,
      unit: "/ 4.00",
      subtitle: academicMeta.text,
      subtitleColor: "text-[#5a6b62]",
      accentDot: academicMeta.dot,
      href: "/dashboard/student/results",
      icon: Award,
      iconBg: "bg-[#0a4b32]/10 text-[#0a4b32] border-[#0a4b32]/20",
    },
    {
      title: "Overall Attendance",
      value: attendanceRate,
      unit: "",
      subtitle: attendanceStatusText,
      subtitleColor: attendanceTextColor,
      accentDot: attendanceDotClass,
      href: "/dashboard/student/attendance",
      icon: Clock,
      iconBg: "bg-emerald-500/10 text-[#0a4b32] border-emerald-500/20",
    },
    {
      title: "Department",
      value: departmentCode,
      unit: "",
      subtitle: `${enrolledSubjectsCount} Subjects • Sem ${currentSemester}`,
      subtitleColor: "text-[#5a6b62]",
      accentDot: "bg-[#0a4b32]",
      href: "#enrolled-subjects",
      icon: Building2,
      iconBg: "bg-teal-500/10 text-teal-800 border-teal-500/20",
    },
    {
      title: "Roll & Registration",
      value: `${rollNo}`,
      unit: "",
      subtitle: `Reg: ${registrationNo}`,
      subtitleColor: "text-[#5a6b62]",
      accentDot: "bg-indigo-600",
      href: "/dashboard/student/profile",
      icon: GraduationCap,
      iconBg: "bg-indigo-500/10 text-indigo-800 border-indigo-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4">
      {cards.map((item, index) => {
        const IconComponent = item.icon;
        return (
          <Link
            key={index}
  return null;
}
