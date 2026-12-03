"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { AuthUser } from "@/types/auth";
import {
  Probidhan,
  StudentPerformanceResponse,
  CgpaBreakdownItem,
} from "@/types/probidhan";
import { probidhanService } from "@/services/probidhan.service";
import { userService } from "@/services/user.service";
import { departmentService } from "@/services/department.service";
import { appToast } from "@/store/useToastStore";
import { appConfirm } from "@/store/useConfirmStore";
import { Skeleton } from "@/components/ui/skeleton";
import CgpaProbidhanSelectorBar from "@/components/dashboard/student/cgpa/CgpaProbidhanSelectorBar";
import CgpaKpiCards from "@/components/dashboard/student/cgpa/CgpaKpiCards";
import CgpaSimulatorCard from "@/components/dashboard/student/cgpa/CgpaSimulatorCard";
import CgpaSemesterBreakdown, {
  SemesterRowData,
} from "@/components/dashboard/student/cgpa/CgpaSemesterBreakdown";
import SemesterGpaModal from "@/components/dashboard/student/cgpa/SemesterGpaModal";

interface StudentCgpaPerformanceProps {
  user: AuthUser;
}

export default function StudentCgpaPerformance({ user }: StudentCgpaPerformanceProps) {
  const [probidhans, setProbidhans] = useState<Probidhan[]>([]);
  const [performance, setPerformance] = useState<StudentPerformanceResponse | null>(null);
  const [loading, setLoading] = useState(true);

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
  const [resolvedDepartmentId, setResolvedDepartmentId] = useState<string>(
    user.studentProfile?.department?.id || user.departmentId || ""
  );

  // Debounce slider changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSimGpa(simulated8thGpa);
    }, 250);
    return () => clearTimeout(timer);
  }, [simulated8thGpa]);

  useEffect(() => {
    let active = true;
    probidhanService
      .getActiveProbidhansWithSync()
      .then((list) => {
        if (active) setProbidhans(list);
      })
      .catch(() => {
        // Fallback handled if empty
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    probidhanService
      .getStudentPerformance({
        simulated8thGpa: debouncedSimGpa,
        probidhanId: previewProbidhanId || undefined,
      })
      .then((res) => {
        if (active) setPerformance(res);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const msg =
          err instanceof Error ? err.message : "Failed to load CGPA performance";
        appToast.error(msg, "Performance Error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [debouncedSimGpa, previewProbidhanId]);

  const activeProbidhanObj = useMemo(() => {
    const targetId = previewProbidhanId || performance?.probidhan?.id;
    return probidhans.find((p) => p.id === targetId) || null;
  }, [probidhans, previewProbidhanId, performance?.probidhan?.id]);

  const resolveStudentDepartmentId = useCallback(async (): Promise<string> => {
    const directId =
      resolvedDepartmentId ||
      user.studentProfile?.department?.id ||
      user.departmentId ||
      performance?.student?.departmentId ||
      performance?.results?.[0]?.departmentId;

    if (directId) {
      setResolvedDepartmentId(directId);
      return directId;
    }

    try {
      const profile = await userService.getProfile();
      const profileDeptId = profile?.studentProfile?.department?.id;
      if (profileDeptId) {
        setResolvedDepartmentId(profileDeptId);
        return profileDeptId;
      }
    } catch {
      // Fall through to department lookup by code/name
    }

    const deptHint =
      performance?.student?.department ||
      user.studentProfile?.department?.code ||
      user.studentProfile?.department?.name;

    if (deptHint) {
      try {
        const depts = await departmentService.getDepartments();
        const normalized = deptHint.trim().toLowerCase();
        const match = depts.find(
          (d) =>
            d.id === deptHint ||
            d.code?.toLowerCase() === normalized ||
            d.name?.toLowerCase() === normalized
        );
        if (match?.id) {
          setResolvedDepartmentId(match.id);
          return match.id;
        }
      } catch {
        // Ignore lookup failure
      }
    }

    return "";
  }, [
    resolvedDepartmentId,
    user.studentProfile?.department?.id,
    user.studentProfile?.department?.code,
    user.studentProfile?.department?.name,
    user.departmentId,
    performance?.student?.departmentId,
    performance?.student?.department,
    performance?.results,
  ]);

  const refreshPerformance = useCallback(
    async (opts?: { previewId?: string }) => {
      const res = await probidhanService.getStudentPerformance({
        simulated8thGpa: debouncedSimGpa,
        probidhanId: (opts?.previewId ?? previewProbidhanId) || undefined,
      });
      setPerformance(res);
    },
    [debouncedSimGpa, previewProbidhanId]
  );

  const handleSelectActiveProbidhan = async (probidhanId: string) => {
    if (!probidhanId) return;
    try {
      setSavingProbidhan(true);
      const res = await probidhanService.selectStudentProbidhan({
        probidhanId,
        simulated8thGpa: debouncedSimGpa,
      });
      setPreviewProbidhanId("");
      setPerformance((prev) => (prev ? { ...prev, ...res } : null));
      await refreshPerformance({ previewId: "" });
      appToast.success(res.message || "Probidhan updated successfully", "Probidhan Saved");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update Probidhan";
      appToast.error(msg, "Update Failed");
    } finally {
      setSavingProbidhan(false);
    }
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

    try {
      setSavingSemesterGpa(true);
      const departmentId = await resolveStudentDepartmentId();
      if (!departmentId) {
        appToast.error(
          "Could not determine your department automatically. Please refresh or contact administration.",
          "Missing Department"
        );
        return;
      }

      const res = await probidhanService.upsertStudentSemesterGpa({
        departmentId,
        probidhanId: performance?.probidhan?.id,
        semester: editingSemester,
        gpa: Number(parsedGpa.toFixed(2)),
        isReferred: isReferredInput,
      });
      setEditingSemester(null);
      await refreshPerformance();
      appToast.success(res.message || `Semester ${editingSemester} GPA saved`, "GPA Updated");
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
      await refreshPerformance();
      appToast.success(res.message || `Semester ${semester} GPA removed`, "GPA Removed");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to remove semester GPA";
      appToast.error(msg, "Delete Failed");
    } finally {
      setDeletingSemester(null);
    }
  };

  const semesterRows: SemesterRowData[] = useMemo(() => {
    const breakdownMap = new Map<number, CgpaBreakdownItem>();
    for (const item of performance?.breakdown || []) {
      breakdownMap.set(item.semester, item);
    }
    const resultSemesters = new Set((performance?.results || []).map((r) => r.semester));

    return Array.from({ length: 8 }, (_, idx) => {
      const sem = idx + 1;
      const item = breakdownMap.get(sem);
      const weightFromProbidhan = activeProbidhanObj?.semesterWeights?.[String(sem)];
      const weight = item?.weight ?? weightFromProbidhan ?? 0;
      const hasSubmittedRecord = resultSemesters.has(sem) || Boolean(item && !item.isSimulated);
      return { semester: sem, weight, item, hasSubmittedRecord };
    });
  }, [performance, activeProbidhanObj]);

  const cumulativeCgpa = useMemo(() => {
    const breakdown = performance?.breakdown || [];
    if (breakdown.length === 0) return 0;
    return breakdown.reduce(
      (sum, item) => sum + (Number(item.gpa) * Number(item.weight)) / 100,
      0
    );
  }, [performance?.breakdown]);

  if (loading && !performance) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  const isPreviewing = Boolean(previewProbidhanId);

  return (
    <div className="space-y-4 sm:space-y-5">
      <CgpaProbidhanSelectorBar
        probidhans={probidhans}
        activeProbidhan={performance?.probidhan}
        previewProbidhanId={previewProbidhanId}
        isPreviewing={isPreviewing}
        savingProbidhan={savingProbidhan}
        onSelectActive={handleSelectActiveProbidhan}
        onSelectPreview={setPreviewProbidhanId}
      />

      <CgpaKpiCards
        performance={performance}
        cumulativeCgpa={cumulativeCgpa}
        simulated8thGpa={simulated8thGpa}
      />

      <CgpaSimulatorCard
        simulated8thGpa={simulated8thGpa}
        cumulativeCgpa={cumulativeCgpa}
        onChangeSimulatedGpa={setSimulated8thGpa}
      />

      <CgpaSemesterBreakdown
        probidhanName={performance?.probidhan?.name}
        rows={semesterRows}
        deletingSemester={deletingSemester}
        onEditSemester={openSemesterModal}
        onDeleteSemester={handleDeleteSemesterGpa}
      />

      <SemesterGpaModal
        semester={editingSemester}
        gpaInput={gpaInput}
        isReferredInput={isReferredInput}
        saving={savingSemesterGpa}
        onChangeGpa={setGpaInput}
        onChangeReferred={setIsReferredInput}
        onClose={() => setEditingSemester(null)}
        onSubmit={handleSaveSemesterGpa}
      />
    </div>
  );
}
