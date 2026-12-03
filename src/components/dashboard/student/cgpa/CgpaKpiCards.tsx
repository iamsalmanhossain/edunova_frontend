"use client";

import React from "react";
import { StudentPerformanceResponse } from "@/types/probidhan";
import { Card, CardContent } from "@/components/ui/card";
import {
  Award,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

interface CgpaKpiCardsProps {
  performance: StudentPerformanceResponse | null;
  cumulativeCgpa: number;
  simulated8thGpa: number;
}

export default function CgpaKpiCards({
  performance,
  cumulativeCgpa,
  simulated8thGpa,
}: CgpaKpiCardsProps) {
  const trend = performance?.analytics?.trend || "stable";
  const TrendIcon =
    trend === "improving"
      ? TrendingUp
      : trend === "declining"
      ? TrendingDown
      : Minus;

  const trendColor =
    trend === "improving"
      ? "text-emerald-700 bg-emerald-50 border-emerald-200"
      : trend === "declining"
      ? "text-rose-700 bg-rose-50 border-rose-200"
      : "text-slate-700 bg-slate-50 border-slate-200";

  return null;
}
