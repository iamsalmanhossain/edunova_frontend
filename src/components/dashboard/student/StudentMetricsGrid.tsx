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
  return null;
}
