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
  return <div />;
}
