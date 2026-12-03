"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AuthUser } from "@/types/auth";
import { StudentDashboardOverviewData } from "@/types/student";
import { studentService } from "@/services/student.service";
import { probidhanService } from "@/services/probidhan.service";
import StudentWelcomeBanner from "./StudentWelcomeBanner";
import StudentMetricsGrid from "./StudentMetricsGrid";
import StudentDashboardSkeleton from "../skeletons/StudentDashboardSkeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  FileText,
  Clock,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Award,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import UpcomingExamsWidget from "../shared/UpcomingExamsWidget";

interface StudentDashboardProps {
  user: AuthUser;
}

function getOrdinalSuffix(num: number): string {
  const j = num % 10;
  const k = num % 100;
  if (j === 1 && k !== 11) return `${num}st`;
  if (j === 2 && k !== 12) return `${num}nd`;
  if (j === 3 && k !== 13) return `${num}rd`;
  return `${num}th`;
}

export default function StudentDashboard({ user }: StudentDashboardProps) {
  const [data, setData] = useState<StudentDashboardOverviewData | null>(null);
  const [probidhanCgpa, setProbidhanCgpa] = useState<number | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<number | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    probidhanService
      .getStudentPerformance({ simulated8thGpa: 4.0 })
      .then((perf) => {
        if (!isMounted || !perf?.breakdown?.length) return;
        const sum = perf.breakdown.reduce(
          (acc, item) => acc + (Number(item.gpa) * Number(item.weight)) / 100,
          0
        );
        setProbidhanCgpa(sum);
      })
      .catch(() => {
        // Fallback to overview academics GPA if Probidhan performance unavailable
      });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    async function fetchOverview() {
      try {
        setLoading(true);
        setError(null);
        const res = await studentService.getOverview(selectedSemester);
        if (isMounted) {
          setData(res);
        }
      } catch (err: unknown) {
        if (isMounted) {
          const message = err instanceof Error ? err.message : "Failed to load dashboard data";
          console.warn("Student dashboard overview warning:", message);
          setError(message);
        }
  return null;
}
