"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { AuthUser } from "@/types/auth";
import {
  Probidhan,
  StudentPerformanceResponse,
  CgpaBreakdownItem,
} from "@/types/probidhan";
import { probidhanService } from "@/services/probidhan.service";
import { appToast } from "@/store/useToastStore";
import { appConfirm } from "@/store/useConfirmStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Award,
  TrendingUp,
  TrendingDown,
  Minus,
  Sliders,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  X,
  RefreshCw,
  Sparkles,
  BookMarked,
} from "lucide-react";

interface StudentCgpaPerformanceProps {
  user: AuthUser;
}

export default function StudentCgpaPerformance({ user }: StudentCgpaPerformanceProps) {
  const [probidhans, setProbidhans] = useState<Probidhan[]>([]);
  const [performance, setPerformance] = useState<StudentPerformanceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Simulator & Preview state
  const [simulated8thGpa, setSimulated8thGpa] = useState<number>(4.0);
  const [debouncedSimGpa, setDebouncedSimGpa] = useState<number>(4.0);
  const [previewProbidhanId, setPreviewProbidhanId] = useState<string>("");
  const [savingProbidhan, setSavingProbidhan] = useState(false);

  // Upsert Semester GPA Modal state
  const [editingSemester, setEditingSemester] = useState<number | null>(null);
  const [gpaInput, setGpaInput] = useState<string>("");
  const [isReferredInput, setIsReferredInput] = useState<boolean>(false);
  const [savingSemesterGpa, setSavingSemesterGpa] = useState(false);
  const [deletingSemester, setDeletingSemester] = useState<number | null>(null);

  // Debounce slider changes so we don't spam the API while dragging
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSimGpa(simulated8thGpa);
    }, 250);
    return () => clearTimeout(timer);
  }, [simulated8thGpa]);

  const loadProbidhans = useCallback(async () => {
    try {
      const list = await probidhanService.getActiveProbidhansWithSync();
      setProbidhans(list);
    } catch {
      // Fallback handled if empty
    }
  }, []);

  const loadPerformance = useCallback(
    async (opts?: { simGpa?: number; previewId?: string; silent?: boolean }) => {
      try {
        if (!opts?.silent) setLoading(true);
        const res = await probidhanService.getStudentPerformance({
          simulated8thGpa: opts?.simGpa ?? debouncedSimGpa,
          probidhanId: (opts?.previewId ?? previewProbidhanId) || undefined,
        });
        setPerformance(res);
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : "Failed to load CGPA performance";
        appToast.error(msg, "Performance Error");
      } finally {
        setLoading(false);
      }
    },
    [debouncedSimGpa, previewProbidhanId]
  );

  useEffect(() => {
    loadProbidhans();
  }, [loadProbidhans]);

  useEffect(() => {
    loadPerformance({ silent: Boolean(performance) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSimGpa, previewProbidhanId]);

  const activeProbidhanObj = useMemo(() => {
    const targetId = previewProbidhanId || performance?.probidhan?.id;
    return probidhans.find((p) => p.id === targetId) || null;
  }, [probidhans, previewProbidhanId, performance?.probidhan?.id]);

  const handleSelectActiveProbidhan = async (probidhanId: string) => {
    if (!probidhanId) return;
    try {
      setSavingProbidhan(true);
      const res = await probidhanService.selectStudentProbidhan({
        probidhanId,
        simulated8thGpa: debouncedSimGpa,
      });
      setPreviewProbidhanId("");
      setPerformance((prev) =>
        prev
          ? {
              ...prev,
              ...res,
            }
          : null
      );
      await loadPerformance({ simGpa: debouncedSimGpa, previewId: "", silent: true });
      appToast.success(res.message || "Probidhan updated successfully", "Probidhan Saved");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update Probidhan";
      appToast.error(msg, "Update Failed");
    } finally {
      setSavingProbidhan(false);
    }
  };

  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    await Promise.all([
      loadProbidhans(),
      loadPerformance({ simGpa: debouncedSimGpa, previewId: previewProbidhanId, silent: true }),
    ]);
    setIsRefreshing(false);
  };

  const openSemesterModal = (semester: number, existing?: CgpaBreakdownItem) => {
    setEditingSemester(semester);
    setGpaInput(existing && !existing.isSimulated ? existing.gpa.toFixed(2) : "");
    setIsReferredInput(existing ? existing.isReferred : false);
  };

  const handleSaveSemesterGpa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSemester === null) return;

    const parsedGpa = parseFloat(gpaInput);
    if (Number.isNaN(parsedGpa) || parsedGpa < 0 || parsedGpa > 4) {
      appToast.warning("Please enter a valid GPA between 0.00 and 4.00.", "Invalid GPA");
      return;
    }

    const departmentId =
      user.studentProfile?.department?.id ||
      performance?.student?.departmentId ||
      performance?.results?.[0]?.departmentId ||
      "";

    if (!departmentId) {
      appToast.error(
        "Department information is missing from your profile. Please contact administration.",
        "Missing Department"
      );
      return;
    }

    try {
      setSavingSemesterGpa(true);
      const res = await probidhanService.upsertStudentSemesterGpa({
        departmentId,
        probidhanId: performance?.probidhan?.id,
        semester: editingSemester,
        gpa: Number(parsedGpa.toFixed(2)),
        isReferred: isReferredInput,
      });
      setEditingSemester(null);
      await loadPerformance({ simGpa: debouncedSimGpa, previewId: previewProbidhanId, silent: true });
      appToast.success(
        res.message || `Semester ${editingSemester} GPA saved`,
        "GPA Updated"
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save semester GPA";
      appToast.error(msg, "Save Failed");
    } finally {
      setSavingSemesterGpa(false);
    }
  };

  const handleDeleteSemesterGpa = async (semester: number) => {
    const confirmed = await appConfirm({
      title: `Remove Semester ${semester} GPA`,
      message: `Are you sure you want to reset and remove your recorded GPA for Semester ${semester}? Your CGPA will be recalculated automatically.`,
      confirmText: "Remove GPA",
      variant: "destructive",
    });
    if (!confirmed) return;

    try {
      setDeletingSemester(semester);
      const res = await probidhanService.deleteStudentSemesterGpa(semester);
      await loadPerformance({ simGpa: debouncedSimGpa, previewId: previewProbidhanId, silent: true });
      appToast.success(res.message || `Semester ${semester} GPA removed`, "GPA Removed");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to remove semester GPA";
      appToast.error(msg, "Delete Failed");
    } finally {
      setDeletingSemester(null);
    }
  };

  // Build 1–8 semester rows merging breakdown & active Probidhan weights
  const semesterRows = useMemo(() => {
    const breakdownMap = new Map<number, CgpaBreakdownItem>();
    for (const item of performance?.breakdown || []) {
      breakdownMap.set(item.semester, item);
    }
    const resultSemesters = new Set(
      (performance?.results || []).map((r) => r.semester)
    );

    return Array.from({ length: 8 }, (_, idx) => {
      const sem = idx + 1;
      const item = breakdownMap.get(sem);
      const weightFromProbidhan = activeProbidhanObj?.semesterWeights?.[String(sem)];
      const weight = item?.weight ?? weightFromProbidhan ?? 0;
      const hasSubmittedRecord = resultSemesters.has(sem) || Boolean(item && !item.isSimulated);

      return {
        semester: sem,
        weight,
        item,
        hasSubmittedRecord,
      };
    });
  }, [performance, activeProbidhanObj]);

  if (loading && !performance) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  const isPreviewing =
    Boolean(previewProbidhanId) && previewProbidhanId !== performance?.probidhan?.id
      ? false
      : Boolean(previewProbidhanId);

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
    <div className="space-y-4 sm:space-y-5">
      {/* 1. Probidhan Selection & Preview Comparison Bar */}
      <Card className="border-[#e2e8e4] rounded-2xl shadow-xs bg-white">
        <CardContent className="p-4 sm:p-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0a4b32] bg-[#0a4b32]/10 px-2.5 py-1 rounded-lg">
                  <BookMarked className="w-3.5 h-3.5" />
                  Active Probidhan: {performance?.probidhan?.name || "N/A"}
                  {performance?.probidhan?.version ? ` (v${performance.probidhan.version})` : ""}
                </span>
                {isPreviewing && (
                  <Badge className="bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100 text-[11px]">
                    <Eye className="w-3 h-3 mr-1" />
                    Preview Mode (Not Saved)
                  </Badge>
                )}
              </div>
              <p className="text-xs text-[#5a6b62]">
                Select your official BTEB Probidhan regulation or temporarily preview how your CGPA compares under another Probidhan.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex items-center gap-2.5">
              {/* Persistent Active Probidhan Selector */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#5a6b62]">
                  My Probidhan
                </label>
                <select
                  value={isPreviewing ? "" : performance?.probidhan?.id || ""}
                  disabled={savingProbidhan || probidhans.length === 0}
                  onChange={(e) => handleSelectActiveProbidhan(e.target.value)}
                  className="h-9 rounded-xl border border-[#dce3df] bg-white px-3 text-xs font-semibold text-[#0f1f17] focus:outline-none focus:ring-2 focus:ring-[#0a4b32]/30"
                >
                  <option value="" disabled>
                    {savingProbidhan ? "Saving..." : "Select Probidhan"}
                  </option>
                  {probidhans.map((p) => (
                    <option key={p.id} value={p.id}>
                      Probidhan {p.name} (v{p.version})
                    </option>
                  ))}
                </select>
              </div>

              {/* Temporary Preview Selector */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#5a6b62]">
                  Preview Another Probidhan
                </label>
                <div className="flex items-center gap-1.5">
                  <select
                    value={previewProbidhanId}
                    onChange={(e) => setPreviewProbidhanId(e.target.value)}
                    className="h-9 rounded-xl border border-[#dce3df] bg-[#f8faf9] px-3 text-xs font-semibold text-[#0f1f17] focus:outline-none focus:ring-2 focus:ring-[#c48b28]/40 flex-1"
                  >
                    <option value="">-- No Preview (Use Active) --</option>
                    {probidhans.map((p) => (
                      <option key={p.id} value={p.id}>
                        Compare: Probidhan {p.name}
                      </option>
                    ))}
                  </select>
                  {isPreviewing && (
                    <Button
                      size="sm"
                      onClick={() => handleSelectActiveProbidhan(previewProbidhanId)}
                      disabled={savingProbidhan}
                      className="h-9 px-3 rounded-xl bg-[#0a4b32] hover:bg-[#073825] text-white text-xs font-bold shrink-0 cursor-pointer"
                    >
                      Apply
                    </Button>
                  )}
                </div>
              </div>

              <div className="flex items-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefreshAll}
                  disabled={isRefreshing}
                  className="h-9 px-3 rounded-xl border-[#dce3df] text-xs font-semibold cursor-pointer gap-1.5 w-full sm:w-auto"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
                  Sync
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Actual CGPA */}
        <Card className="border-[#e2e8e4] rounded-2xl shadow-xs bg-white">
          <CardContent className="p-4 sm:p-5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5a6b62]">
                Actual CGPA
              </span>
              <span className="p-1.5 rounded-lg bg-[#0a4b32]/10 text-[#0a4b32]">
                <Award className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-black text-[#0f1f17]">
                {(performance?.actualCgpa ?? 0).toFixed(2)}
              </span>
              <span className="text-xs font-semibold text-[#5a6b62]">/ 4.00</span>
            </div>
            <p className="text-[11px] text-[#5a6b62]">
              Completed Weight:{" "}
              <span className="font-bold text-[#0a4b32]">
                {performance?.totalSubmittedWeight ?? 0}%
              </span>{" "}
              ({performance?.analytics?.totalCompletedSemesters ?? 0} semesters)
            </p>
          </CardContent>
        </Card>

        {/* Projected Final CGPA */}
        <Card className="border-[#c48b28]/30 rounded-2xl shadow-xs bg-gradient-to-br from-amber-50/50 to-white">
          <CardContent className="p-4 sm:p-5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8a5d14]">
                Projected Final CGPA
              </span>
              <span className="p-1.5 rounded-lg bg-[#c48b28]/15 text-[#c48b28]">
                <Sparkles className="w-4 h-4" />
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-black text-[#0f1f17]">
                {(performance?.projectedCgpa ?? 0).toFixed(2)}
              </span>
              <span className="text-xs font-semibold text-[#5a6b62]">/ 4.00</span>
            </div>
            <p className="text-[11px] text-[#5a6b62]">
              {performance?.is8thSemesterSimulated ? (
                <>
                  Simulating 8th Sem at{" "}
                  <span className="font-bold text-[#8a5d14]">
                    {(performance?.projected8thGpaUsed ?? simulated8thGpa).toFixed(2)}
                  </span>{" "}
                  ({performance?.totalProjectedWeight ?? 0}% weight)
                </>
              ) : (
                <>All submitted weights included ({performance?.totalProjectedWeight ?? 0}%)</>
              )}
            </p>
          </CardContent>
        </Card>

        {/* Trend & Extremes */}
        <Card className="border-[#e2e8e4] rounded-2xl shadow-xs bg-white">
          <CardContent className="p-4 sm:p-5 space-y-2">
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

        {/* Referred Summary */}
        <Card className="border-[#e2e8e4] rounded-2xl shadow-xs bg-white">
          <CardContent className="p-4 sm:p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5a6b62]">
                Referred Summary
              </span>
              {performance?.analytics?.referredSummary?.hasReferred ? (
                <span className="p-1.5 rounded-lg bg-rose-50 text-rose-600">
                  <AlertTriangle className="w-4 h-4" />
                </span>
              ) : (
                <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              )}
            </div>
            {performance?.analytics?.referredSummary?.hasReferred ? (
              <div className="space-y-1">
                <p className="text-lg font-black text-rose-600">
                  {performance.analytics.referredSummary.totalReferred} Referred
                </p>
                <p className="text-[11px] text-[#5a6b62]">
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
                <p className="text-lg font-black text-emerald-700">All Clear</p>
                <p className="text-[11px] text-[#5a6b62]">No referred semesters recorded</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 3. Interactive 8th-Semester GPA Simulator */}
      <Card className="border-[#e2e8e4] rounded-2xl shadow-xs bg-white">
        <CardHeader className="pb-2 pt-4 px-4 sm:px-5">
          <CardTitle className="text-sm sm:text-base font-bold text-[#0f1f17] flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#0a4b32]" />
            8th-Semester GPA Simulator
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 sm:px-5 pb-4 sm:pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#5a6b62]">
                  Drag slider to simulate your 8th-semester GPA (0.00 – 4.00)
                </span>
                <span className="font-bold text-[#0a4b32]">
                  Projected CGPA: {(performance?.projectedCgpa ?? 0).toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={4}
                step={0.01}
                value={simulated8thGpa}
                onChange={(e) => setSimulated8thGpa(parseFloat(e.target.value))}
                className="w-full accent-[#0a4b32] cursor-pointer"
              />
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Label htmlFor="sim-8th-gpa" className="text-xs font-semibold text-[#5a6b62]">
                Target GPA:
              </Label>
              <Input
                id="sim-8th-gpa"
                type="number"
                min={0}
                max={4}
                step={0.01}
                value={simulated8thGpa}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (!Number.isNaN(val)) {
                    setSimulated8thGpa(Math.min(4, Math.max(0, val)));
                  }
                }}
                className="w-24 h-9 rounded-xl text-center font-bold text-sm"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 4. Semester 1–8 GPA Management (Desktop Table + Mobile Cards) */}
      <Card className="border-[#e2e8e4] rounded-2xl shadow-xs bg-white overflow-hidden">
        <CardHeader className="p-4 sm:p-5 border-b border-[#e2e8e4] flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm sm:text-base font-bold text-[#0f1f17]">
              Semester 1–8 GPA Breakdown
            </CardTitle>
            <p className="text-xs text-[#5a6b62] mt-0.5">
              Add or update your semester-wise GPA to compute your weighted CGPA under Probidhan{" "}
              {performance?.probidhan?.name || ""}.
            </p>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f7faf8] border-b border-[#e2e8e4] text-[11px] font-bold uppercase tracking-wider text-[#5a6b62]">
                  <th className="py-3 px-5">Semester</th>
                  <th className="py-3 px-4">Weight (%)</th>
                  <th className="py-3 px-4">GPA</th>
                  <th className="py-3 px-4">Weighted Points</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef3f0] text-xs">
                {semesterRows.map(({ semester, weight, item, hasSubmittedRecord }) => (
                  <tr key={semester} className="hover:bg-[#fafcfb] transition-colors">
                    <td className="py-3.5 px-5 font-bold text-[#0f1f17]">
                      Semester {semester}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#5a6b62]">{weight}%</td>
                    <td className="py-3.5 px-4 font-black text-[#0f1f17]">
                      {item ? item.gpa.toFixed(2) : "—"}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#0a4b32]">
                      {item ? item.weightedPoints.toFixed(3) : "—"}
                    </td>
                    <td className="py-3.5 px-4">
                      {!item ? (
                        <Badge variant="outline" className="text-[#5a6b62] border-[#dce3df]">
                          Pending
                        </Badge>
                      ) : item.isSimulated ? (
                        <Badge className="bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100">
                          Simulated
                        </Badge>
                      ) : item.isReferred ? (
                        <Badge className="bg-rose-100 text-rose-700 border-rose-200 hover:bg-rose-100">
                          Referred
                        </Badge>
                      ) : (
                        <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100">
                          Passed
                        </Badge>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openSemesterModal(semester, item)}
                          className="h-7 px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer gap-1"
                        >
                          {hasSubmittedRecord ? (
                            <>
                              <Pencil className="w-3 h-3" /> Edit
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3" /> Add GPA
                            </>
                          )}
                        </Button>
                        {hasSubmittedRecord && (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={deletingSemester === semester}
                            onClick={() => handleDeleteSemesterGpa(semester)}
                            className="h-7 px-2 rounded-lg text-[11px] text-rose-600 border-rose-200 hover:bg-rose-50 cursor-pointer"
                            aria-label={`Remove Semester ${semester} GPA`}
                          >
                            {deletingSemester === semester ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Trash2 className="w-3 h-3" />
                            )}
                          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
