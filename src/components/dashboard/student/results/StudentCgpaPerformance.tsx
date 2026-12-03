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

  return null;
}
