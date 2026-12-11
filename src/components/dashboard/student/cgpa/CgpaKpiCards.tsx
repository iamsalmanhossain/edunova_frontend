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

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
      {/* CGPA Card */}
      <Card className="border-[#c48b28]/30 rounded-2xl shadow-xs bg-gradient-to-br from-amber-50/50 to-white">
        <CardContent className="p-3.5 sm:p-5 space-y-1.5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#8a5d14]">
              CGPA
            </span>
            <span className="p-1.5 rounded-lg bg-[#c48b28]/15 text-[#c48b28] shrink-0">
              <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-xl sm:text-3xl font-black text-[#0f1f17]">
              {cumulativeCgpa.toFixed(2)}
            </span>
            <span className="text-[11px] sm:text-xs font-semibold text-[#5a6b62]">/ 4.00</span>
          </div>
          <p className="text-[10px] sm:text-[11px] text-[#5a6b62] leading-snug">
            {performance?.is8thSemesterSimulated ? (
              <>
                Simulating 8th Sem at{" "}
                <span className="font-bold text-[#8a5d14]">
                  {(performance?.projected8thGpaUsed ?? simulated8thGpa).toFixed(2)}
                </span>{" "}
                ({performance?.totalProjectedWeight ?? 0}% weight)
              </>
            ) : (
              <>
                Completed Weight:{" "}
                <span className="font-bold text-[#0a4b32]">
                  {performance?.totalSubmittedWeight ?? 0}%
                </span>{" "}
                ({performance?.analytics?.totalCompletedSemesters ?? 0} sem)
              </>
            )}
          </p>
        </CardContent>
      </Card>

      {/* Referred Summary */}
      <Card className="border-[#e2e8e4] rounded-2xl shadow-xs bg-white">
        <CardContent className="p-3.5 sm:p-5 space-y-1.5 sm:space-y-2">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5a6b62] truncate">
              Referred Summary
            </span>
            {performance?.analytics?.referredSummary?.hasReferred ? (
              <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600 shrink-0">
                <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </span>
            ) : (
              <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </span>
            )}
          </div>
          {performance?.analytics?.referredSummary?.hasReferred ? (
            <div className="space-y-1">
              <p className="text-base sm:text-lg font-black text-rose-600">
                {performance.analytics.referredSummary.totalReferred} Referred
              </p>
              <p className="text-[10px] sm:text-[11px] text-[#5a6b62]">
                Semesters:{" "}
                <span className="font-bold text-[#0f1f17]">
                  {performance.analytics.referredSummary.referredSemesters
                    .map((s) => `Sem ${s}`)
                    .join(", ")}
                </span>
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-base sm:text-lg font-black text-emerald-700">All Clear</p>
              <p className="text-[10px] sm:text-[11px] text-[#5a6b62]">
                No referred semesters
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Trend & Extremes (Full width on mobile/tablet, 1/3 on desktop) */}
      <Card className="col-span-2 lg:col-span-1 border-[#e2e8e4] rounded-2xl shadow-xs bg-white">
        <CardContent className="p-3.5 sm:p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#5a6b62]">
              GPA Trend
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border capitalize ${trendColor}`}
            >
              <TrendIcon className="w-3 h-3" />
              {trend}
            </span>
          </div>
          <div className="text-xs text-[#0f1f17] space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[#5a6b62]">Highest:</span>
              <span className="font-bold text-emerald-700">
                {performance?.analytics?.highestSemester
                  ? `Sem ${performance.analytics.highestSemester.semester} (${performance.analytics.highestSemester.gpa.toFixed(2)})`
                  : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#5a6b62]">Lowest:</span>
              <span className="font-bold text-amber-700">
                {performance?.analytics?.lowestSemester
                  ? `Sem ${performance.analytics.lowestSemester.semester} (${performance.analytics.lowestSemester.gpa.toFixed(2)})`
                  : "—"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
